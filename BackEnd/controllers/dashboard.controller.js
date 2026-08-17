import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import { getDashboardOverview } from "../services/dashboard.service.js";

export const getOverview = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const overviewData = await getDashboardOverview(userId);
  return res
    .status(200)
    .json(new ApiResponse(200, overviewData, "Dashboard overview aggregated successfully"));
});
