import { useEffect, useState } from "react";

import { reportApi } from "../api/report.api";
import { getErrorMessage } from "../utils/error";

import type {
  Report,
  ReportType,
} from "../types/report.types";

export default function useReport(
  type: ReportType,
  date: string
) {
  const [report, setReport] = useState<Report | null>(
    null
  );

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;

    const fetchReport = async () => {
      setIsLoading(true);
      setError("");
      setReport(null);

      try {
        const data = await reportApi.getReport(
          type,
          date
        );

        if (active) {
          setReport(data);
        }
      } catch (error) {
        if (active) {
          setError(getErrorMessage(error));
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    void fetchReport();

    return () => {
      active = false;
    };
  }, [type, date, refreshKey]);

  const refetch = () => {
    setRefreshKey((previous) => previous + 1);
  };

  return {
    report,
    isLoading,
    error,
    refetch,
  };
}