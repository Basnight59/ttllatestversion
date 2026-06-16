import { FaithFrameworkId, SphinxResponse } from "../types";

export const generateSphinxAnalysis = async (
  query: string, 
  frameworkId: FaithFrameworkId
): Promise<SphinxResponse> => {
  const response = await fetch("/api/analyze", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query, frameworkId }),
  });

  if (!response.ok) {
    const errorMsg = await response.text();
    throw new Error(errorMsg || "Failed to generate S.P.H.I.N.X. analysis.");
  }

  return response.json() as Promise<SphinxResponse>;
};
