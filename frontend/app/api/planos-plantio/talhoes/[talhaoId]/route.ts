import { assertSameOrigin, authFailure, authJson } from "@/lib/auth/server";
import { requestPlano } from "@/features/planos-plantio/server";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ talhaoId: string }> },
) {
  try {
    assertSameOrigin(request);
    return authJson(await requestPlano("create", (await params).talhaoId), 201);
  } catch (error) {
    return authFailure(error);
  }
}
