import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import * as scannerService from "../services/scanner.service.js";

export const logScan = asyncHandler(async (req, res) => {
  const scanData = req.body;
  const result = await scannerService.logScanResult(req.user._id, scanData);
  return res.status(201).json(new ApiResponse(201, result, "Scan result logged"));
});

export const getHistory = asyncHandler(async (req, res) => {
  const history = await scannerService.getScanHistory(req.user._id);
  return res.status(200).json(new ApiResponse(200, history, "Scan history fetched"));
});
