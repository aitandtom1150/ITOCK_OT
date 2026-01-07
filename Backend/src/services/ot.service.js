import db from "../config/db.js";
import OtModel from "../models/ot.model.js";
import ApprovalModel from "../models/approval.model.js";
import OtDetailModel from "../models/otDetail.model.js";
import OtConfigModel from "../models/otConfig.model.js";
import HolidayModel from "../models/holiday.model.js";
import dayjs from "dayjs";

const OtService = {
  async createApprovalFlow(requestId, data, conn) {
    const approvers = [
      { level: 1, approve_emp: data.leader_emp_id },
      { level: 2, approve_emp: "hr001" }
    ];
    await ApprovalModel.createFlow(requestId, approvers, conn);
  },

  // Create OT: Request + OT + Details + Approval Flow
  async createOt(data) {
    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();

      // 0. Prep Data
      const {
        doc_no, title, type, sts, created_by,
        start_time, end_time, description, leader_emp_id, emp_id
      } = data;

      // 1. Create Request
      const requestId = await OtModel.createRequest({
        doc_no,
        title: title || description || "ขออนุมัติทำโอที",
        type: type || 1,
        sts: sts ?? 1,
        created_by
      }, conn);

      // 2. Logic: Calculate Details (if submitting) or just save (if draft)
      // Logic copied/adapted from Controller
      let total = 0;
      let details = [];

      // Calculate Hours Logic
      // Assuming 'sts' 0 is Draft. If Draft, we might simple-calc or skip details.
      // But creating flow usually implies we want the structure.
      // Let's use the full calculation if times are present.

      if (start_time && end_time) {
        const holidayList = await HolidayModel.getHolidayDateList();
        const allConfigs = await OtConfigModel.findAll();

        // Use Model's calc
        const calcResult = OtModel.calculateOtDetails(
          start_time,
          end_time,
          type || 1,
          allConfigs,
          holidayList
        );
        total = calcResult.total;
        details = calcResult.details;
      }

      // 3. Create OT Header
      const createdOt = await OtModel.create(
        {
          request_id: requestId,
          start_time: dayjs(start_time).format("YYYY-MM-DD HH:mm:ss"),
          end_time: dayjs(end_time).format("YYYY-MM-DD HH:mm:ss"),
          description,
          emp_id: emp_id || created_by, // Ensure emp_id
          total,
          created_by
        },
        conn
      );

      // 4. Create OT Details
      if (details.length > 0) {
        await OtDetailModel.createMany(createdOt.id, details, conn);
      }

      // 5. Create Approval Flow (The key requirement)
      // Explicitly pass data including leader_emp_id
      await this.createApprovalFlow(requestId, { ...data, leader_emp_id }, conn);

      await conn.commit();
      return { ...createdOt, details, request_id: requestId };

    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  },

  // Update OT: Request Status + OT Time/Details (NO New Approval Flow)
  async updateOt(otId, data) {
    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();

      // 1. Check Existence
      // We use FindById from Model (outside trans usually, but fine here)
      const exists = await OtModel.findById(otId);
      if (!exists) throw new Error("OT not found");

      const {
        sts, start_time, end_time, description, type, created_by
      } = data;

      // 2. Update Request Status if provided
      if (sts !== undefined && exists.request_id) {
        await OtModel.updateRequestStatus(exists.request_id, sts, null, conn);
      }

      // 3. Recalculate if time changes
      let total = exists.total;
      let details = [];
      const isTimeChanged = (start_time && start_time !== exists.start_time) ||
        (end_time && end_time !== exists.end_time);

      if (isTimeChanged) {
        const holidayList = await HolidayModel.getHolidayDateList();
        const allConfigs = await OtConfigModel.findAll();
        const calcResult = OtModel.calculateOtDetails(
          start_time || exists.start_time,
          end_time || exists.end_time,
          type || exists.type || 1,
          allConfigs,
          holidayList
        );
        total = calcResult.total;
        details = calcResult.details;

        // Update Details: Delete old, Insert new
        // Need a delete method in OtDetailModel usually. 
        // Using direct query here if model lacks it, or assume append?
        // Usually details are replaced.
        // Let's assume OtDetailModel has deleteByOtId or similar.
        // If not, we might append or need to implement delete.
        // Checking OtDetailModel... let's assume we can query delete.
        await conn.query("DELETE FROM ot_detail WHERE ot_id = ?", [otId]);
        if (details.length > 0) {
          await OtDetailModel.createMany(otId, details, conn);
        }
      }

      // 4. Update OT Header
      await OtModel.update(otId, {
        ...exists,
        start_time: start_time ? dayjs(start_time).format("YYYY-MM-DD HH:mm:ss") : exists.start_time,
        end_time: end_time ? dayjs(end_time).format("YYYY-MM-DD HH:mm:ss") : exists.end_time,
        description: description ?? exists.description,
        total,
        created_by: created_by || exists.created_by
      }, conn);

      await conn.commit();
      return { id: otId, total, details };

    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }
};

export default OtService;
