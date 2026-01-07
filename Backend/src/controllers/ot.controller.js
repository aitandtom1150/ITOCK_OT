import dayjs from "dayjs";
import OtModel from "../models/ot.model.js";
import OtDetailModel from "../models/otDetail.model.js";
import OtConfigModel from "../models/otConfig.model.js";
import HolidayModel from "../models/holiday.model.js";
import { catchAsync } from "../utils/catchAsync.js"; // Import ตัวที่สร้างใหม่
import { sendResponse } from "../utils/response.js"; //
import ApprovalModel from "../models/approval.model.js";
import OtService from "../services/ot.service.js"; // Import OtService

// --- Helper Functions (Private) ---
const calculateHours = (start, end) => {
  const s = dayjs(start);
  const e = dayjs(end);
  const diffMinutes = e.diff(s, "minute");
  return diffMinutes > 0 ? parseFloat((diffMinutes / 60).toFixed(2)) : 0;
};

// --- Controllers ---

export const getAllEmployee = catchAsync(async (req, res) => {
  const { emp_id } = req.query;
  const data = await OtModel.AllEmployee(emp_id);
  sendResponse(res, 200, data);
});

export const getRequest = catchAsync(async (req, res) => {
  const data = await OtModel.requestOt();
  sendResponse(res, 200, data);
});

export const getOtById = catchAsync(async (req, res) => {
  const { id } = req.params;
  const item = await OtModel.findById(id);
  if (!item) throw { statusCode: 404, message: "OT not found" };

  sendResponse(res, 200, item);
});

export const createOt = catchAsync(async (req, res) => {
  const body = req.body;
  delete body.id;

  if (!body.start_time || !body.end_time || !body.emp_id) {
    throw {
      statusCode: 400,
      message: "Require fields: start_time, end_time, emp_id",
    };
  }

  // Prepare DocNo before calling service (or service could do it)
  // Let's keep DocNo generation here or move to service? 
  // Service has it as 'doc_no' input.
  const lastDoc = await OtModel.getLastRequestDocNo();
  const docNo = OtModel.generateNextDocNo(lastDoc);

  const serviceData = {
    ...body,
    doc_no: docNo,
    // Default sts to 1 if not provided, or Use body.sts
    sts: body.sts ?? 1
  };

  // ✅ Call Service
  const result = await OtService.createOt(serviceData);

  sendResponse(
    res,
    201,
    result,
    "Created OT and Approval Flow Successfully"
  );
});

export const updateOt = catchAsync(async (req, res) => {
  const { id } = req.params;
  const body = req.body;

  // ✅ Call Service
  const result = await OtService.updateOt(id, body);

  sendResponse(res, 200, result, "Updated OT Successfully");
});

export const submitOtRequest = catchAsync(async (req, res) => {
  const { items } = req.body;
  if (!items || items.length === 0)
    throw { statusCode: 400, message: "No items selected" };

  const allConfigs = await OtConfigModel.findAll();
  const holidayList = await HolidayModel.getHolidayDateList();
  const processedRequestIds = new Set();

  // Parallel Processing (Optional: use Promise.all for better performance if items are many)
  for (const item of items) {
    const otData = await OtModel.findById(item.id);
    if (!otData) continue;

    const { total, details } = OtModel.calculateOtDetails(
      otData.start_time,
      otData.end_time,
      1, // default type
      allConfigs,
      holidayList
    );

    if (details.length > 0) await OtDetailModel.createMany(otData.id, details);

    await OtModel.update(otData.id, { ...otData, total });
    if (otData.request_id) processedRequestIds.add(otData.request_id);
  }

  // Update Request Statuses
  for (const reqId of processedRequestIds) {
    await OtModel.updateRequestStatus(reqId, "1");
  }

  sendResponse(res, 200, null, "Submitted successfully");
});

export const deleteOt = catchAsync(async (req, res) => {
  const { id } = req.params;
  const exists = await OtModel.findById(id);
  if (!exists) throw { statusCode: 404, message: "OT not found" };

  await OtModel.remove(id);
  sendResponse(res, 200, null, "Deleted");
});
