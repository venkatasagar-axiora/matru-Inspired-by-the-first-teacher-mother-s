import { useQuery } from "@tanstack/react-query";
import { getReportCard } from "../api/reportCardApi";

export function useReportCard() {
    return useQuery({
        queryKey: ["report-card"],
        queryFn: getReportCard,
    });
}