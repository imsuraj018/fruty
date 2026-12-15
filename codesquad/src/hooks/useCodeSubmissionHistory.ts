
import { useCallback, useEffect, useState } from "react";

import {
  getCodeSubmissionHistory,
  getCodeSubmissionDetails,
  type CodeSubmission,
  type CodeSubmissionDetails,
} from "../services/codeSubmissionHistoryService";

export function useCodeSubmissionHistory() {
  const [submissions, setSubmissions] = useState<CodeSubmission[]>([]);
  const [selectedSubmission, setSelectedSubmission] =
    useState<CodeSubmissionDetails | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [limit] = useState(20);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(false);

  const fetchSubmissions = useCallback(
    async (nextOffset = 0) => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await getCodeSubmissionHistory(
          limit,
          nextOffset
        );

        setSubmissions(response.items);
        setOffset(nextOffset);
        setHasMore(response.count === limit);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load submission history."
        );
      } finally {
        setIsLoading(false);
      }
    },
    [limit]
  );

  const fetchSubmissionDetails = useCallback(
    async (submissionId: string) => {
      setIsLoadingDetails(true);
      setError(null);

      try {
        const details = await getCodeSubmissionDetails(submissionId);
        setSelectedSubmission(details);
        return details;
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load submission details."
        );
        return null;
      } finally {
        setIsLoadingDetails(false);
      }
    },
    []
  );

  const closeDetails = useCallback(() => {
    setSelectedSubmission(null);
  }, []);

  const goToNextPage = useCallback(() => {
    if (hasMore && !isLoading) {
      void fetchSubmissions(offset + limit);
    }
  }, [fetchSubmissions, hasMore, isLoading, offset, limit]);

  const goToPreviousPage = useCallback(() => {
    if (offset > 0 && !isLoading) {
      void fetchSubmissions(Math.max(0, offset - limit));
    }
  }, [fetchSubmissions, isLoading, offset, limit]);

  const refresh = useCallback(() => {
    void fetchSubmissions(offset);
  }, [fetchSubmissions, offset]);

  useEffect(() => {
    void fetchSubmissions(0);
  }, [fetchSubmissions]);

  return {
    submissions,
    selectedSubmission,
    isLoading,
    isLoadingDetails,
    error,
    offset,
    limit,
    hasMore,
    fetchSubmissions,
    fetchSubmissionDetails,
    closeDetails,
    goToNextPage,
    goToPreviousPage,
    refresh,
  };
}
