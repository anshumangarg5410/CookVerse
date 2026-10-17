import { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ScanLine, ArrowRight, ShieldCheck, AlertCircle } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import Skeleton from "react-loading-skeleton";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import productService from "../../services/productService";

export default function RecentScans() {
  const { isDark } = useTheme();
  const { user } = useAuth();
  const navigate = useNavigate();

  const userKey = user?.id || user?.email || "anonymous";

  // Curated recent scans matching the approved design reference
  const defaultScans = [
    {
      id: "scan-amul-milk",
      barcode: "8901262010010",
      productName: "Amul Toned Milk",
      timeAgo: "2 hours ago",
      status: "Healthy",
      statusColor: "bg-[#32D583]/15 text-[#32D583] border-[#32D583]/30",
      image: "/dashboard/scan_amul_clean.png",
    },
    {
      id: "scan-maggi-noodles",
      barcode: "8901058852272",
      productName: "Maggi 2-Minute Noodles",
      timeAgo: "1 day ago",
      status: "Moderate",
      statusColor: "bg-[#FFB347]/15 text-[#FFB347] border-[#FFB347]/30",
      image: "/dashboard/scan_bag_clean.png",
    },
    {
      id: "scan-quaker-oats",
      barcode: "8901491101837",
      productName: "Quaker Oats",
      timeAgo: "2 days ago",
      status: "Healthy",
      statusColor: "bg-[#32D583]/15 text-[#32D583] border-[#32D583]/30",
      image: "/dashboard/scan_bag_clean.png",
    },
    {
      id: "scan-lays-classic",
      barcode: "8901491100236",
      productName: "Lay's Classic",
      timeAgo: "3 days ago",
      status: "High",
      statusColor: "bg-[#FF5A52]/15 text-[#FF5A52] border-[#FF5A52]/30",
      image: "/dashboard/scan_bag_clean.png",
    },
  ];

  // TanStack Query (Shared cache with DashboardStats)
  const { data: scanHistoryData, isLoading } = useQuery({
    queryKey: ["scanHistory", userKey],
    queryFn: async () => {
      const res = await productService.getScanHistory();
      return res?.success ? res : {};
    },
    staleTime: 1000 * 60 * 5,
  });

  const scans = useMemo(() => {
    if (scanHistoryData && Array.isArray(scanHistoryData.history) && scanHistoryData.history.length > 0) {
      const mapped = scanHistoryData.history.slice(0, 4).map((item, idx) => {
        const rawStatus = item.nutriscore_grade || item.health_rating || "";
        let status = "Healthy";
        let statusColor = "bg-[#32D583]/15 text-[#32D583] border-[#32D583]/30";

        if (rawStatus === "c" || rawStatus === "moderate" || rawStatus === "medium") {
          status = "Moderate";
          statusColor = "bg-[#FFB347]/15 text-[#FFB347] border-[#FFB347]/30";
        } else if (rawStatus === "d" || rawStatus === "e" || rawStatus === "high") {
          status = "High";
          statusColor = "bg-[#FF5A52]/15 text-[#FF5A52] border-[#FF5A52]/30";
        }

        return {
          id: item._id || item.barcode || `scan-${idx}`,
          barcode: item.barcode,
          productName: item.product_name || item.name || "Scanned Food Item",
          timeAgo: item.scannedAt
            ? new Date(item.scannedAt).toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
              })
            : "Recently",
          status,
          statusColor,
          image: item.image_url || defaultScans[idx % defaultScans.length].image,
        };
      });

      if (mapped.length < 4) {
        return [...mapped, ...defaultScans.slice(mapped.length)];
      }
      return mapped;
    }
    return defaultScans;
  }, [scanHistoryData]);

  const handleScanClick = (item) => {
    navigate(`/ingredient-scanner?barcode=${encodeURIComponent(item.barcode)}`);
  };

  return (
    <section aria-labelledby="recent-scans-heading" className="w-full">
      {/* ── Header Row ── */}
      <div className="flex items-center justify-between mb-3.5">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-[#32D583]/15 text-[#32D583]">
            <ScanLine className="w-4 h-4" />
          </div>
          <h3
            id="recent-scans-heading"
            className={`text-base sm:text-lg font-bold leading-tight ${
              isDark ? "text-[#FFF8EF]" : "text-stone-900"
            }`}
          >
            Recent Scans
          </h3>
        </div>

        <Link
          to="/ingredient-scanner"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF922E] hover:text-[#FFB347] transition-colors"
        >
          <span>View All</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* ── Scan Items List Container ── */}
      <div
        className={`rounded-2xl p-2.5 sm:p-3 border space-y-2 select-none ${
          isDark
            ? "bg-[#1C1611]/90 border-white/10 shadow-[0_8px_24px_rgba(0,0,0,0.35)]"
            : "bg-white border-[#EAE2D5] shadow-[0_6px_20px_rgba(50,30,10,0.06)]"
        }`}
      >
        {isLoading && !scanHistoryData ? (
          <div className="space-y-2.5 p-1">
            {[1, 2, 3].map((n) => (
              <div key={n} className="flex items-center gap-3 p-1">
                <Skeleton width={40} height={40} borderRadius={8} />
                <div className="flex-1">
                  <Skeleton width="65%" height={14} className="mb-1" />
                  <Skeleton width="40%" height={10} />
                </div>
              </div>
            ))}
          </div>
        ) : (
          scans.map((scan) => (
            <div
              key={scan.id}
              onClick={() => handleScanClick(scan)}
              className={`group p-2 rounded-xl flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                isDark ? "hover:bg-white/5" : "hover:bg-stone-50"
              }`}
            >
            {/* Left: Thumbnail + Names */}
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-10 h-10 rounded-lg overflow-hidden p-1 shrink-0 flex items-center justify-center border ${
                  isDark
                    ? "bg-[#251A12] border-white/10"
                    : "bg-stone-100 border-stone-200"
                }`}
              >
                <img
                  src={scan.image}
                  alt={scan.productName}
                  className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-110"
                  loading="lazy"
                />
              </div>

              <div className="min-w-0">
                <p
                  className={`text-xs sm:text-[13px] font-bold truncate leading-tight group-hover:text-[#FF922E] transition-colors ${
                    isDark ? "text-[#FFF8EF]" : "text-stone-900"
                  }`}
                >
                  {scan.productName}
                </p>
                <p
                  className={`text-[10px] sm:text-[11px] mt-0.5 ${
                    isDark ? "text-stone-400" : "text-stone-600"
                  }`}
                >
                  {scan.timeAgo}
                </p>
              </div>
            </div>

            {/* Right: Health Status Badge */}
            <div className="shrink-0 flex items-center gap-1">
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide uppercase border ${scan.statusColor}`}
              >
                {scan.status === "Healthy" && (
                  <ShieldCheck className="w-2.5 h-2.5" />
                )}
                <span>{scan.status}</span>
              </span>
            </div>
          </div>
        ))
      )}
      </div>
    </section>
  );
}
