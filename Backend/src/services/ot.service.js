import db from "../config/db.js";
import OtModel from "../models/ot.model.js";
import ApprovalModel from "../models/approval.model.js";

const OtService = {
  async submitOt(data) {
    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();

      // 1) สร้าง request
      const requestId = await OtModel.createRequest({
        doc_no: data.doc_no,
        title: data.title,
        type: data.type,
        sts: 1, // SUBMIT / PENDING
        created_by: data.created_by
      });

      // 2) สร้าง OT
      await OtModel.create(
        { ...data, request_id: requestId },
        conn
      );

      // 3) สร้าง approval (ระบบทำเอง)
      const approvers = [
        { level: 1, approve_emp: data.leader_emp_id }, // หัวหน้า
        { level: 2, approve_emp: "hr001" }              // HR
      ];

      await ApprovalModel.createFlow(requestId, approvers, conn);

      await conn.commit();
      return requestId;
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }
};

export default OtService;
