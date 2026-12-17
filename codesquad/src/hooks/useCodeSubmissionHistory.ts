
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  getCodeSubmissionHistory,
  getCodeSubmissionDetails,
  type CodeSubmission,
  type CodeSubmissionDetails,
} from "../services/codeSubmissionHistoryService";

const PAGE_SIZE = 20;

export function useCodeSubmissionHistory() {
  const [submissions, setSubmissions] = useState<CodeSubmission[]>([]);
  const [selectedSubmission, setSelectedSubmission] =
    useState<CodeSubmissionDetails | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [detailsError, setDetailsError] = useState<string | null>(null);

  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(false);

  // Identifies the latest detail request.
  const detailRequestId = useRef(0);

  const fetchSubmissions = useCallback(
    async (nextOffset = 0) => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await getCodeSubmissionHistory(
          PAGE_SIZE,
          nextOffset
        );

        setSubmissions(response.items);
        setOffset(nextOffset);
        setHasMore(response.items.length === PAGE_SIZE);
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
    []
  );

  const fetchSubmissionDetails = useCallback(
    async (submissionId: string) => {
      const requestId = ++detailRequestId.current;

      setSelectedSubmission(null);
      setDetailsError(null);
      setIsLoadingDetails(true);

      try {
        const details = await getCodeSubmissionDetails(submissionId);

        // Ignore responses from older requests.
        if (requestId !== detailRequestId.current) {
          return null;
        }

        setSelectedSubmission(details);
        return details;
      } catch (err) {
        if (requestId === detailRequestId.current) {
          setDetailsError(
            err instanceof Error
              ? err.message
              : "Failed to load submission details."
          );
        }

        return null;
      } finally {
        if (requestId === detailRequestId.current) {
          setIsLoadingDetails(false);
        }
      }
    },
    []
  );

  const closeDetails = useCallback(() => {
    // Invalidate any request that is still in progress.
    detailRequestId.current += 1;

    setSelectedSubmission(null);
    setDetailsError(null);
    setIsLoadingDetails(false);
  }, []);

  const goToNextPage = useCallback(() => {
    if (hasMore && !isLoading) {
      void fetchSubmissions(offset + PAGE_SIZE);
    }
  }, [fetchSubmissions, hasMore, isLoading, offset]);

  const goToPreviousPage = useCallback(() => {
    if (offset > 0 && !isLoading) {
      void fetchSubmissions(Math.max(0, offset - PAGE_SIZE));
    }
  }, [fetchSubmissions, isLoading, offset]);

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
    detailsError,
    offset,
    limit: PAGE_SIZE,
    hasMore,
    fetchSubmissions,
    fetchSubmissionDetails,
    closeDetails,
    goToNextPage,
    goToPreviousPage,
    refresh,
  };
}
