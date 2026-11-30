import { authFailure, authJson } from "@/lib/auth/server";
import { requestPlano } from "@/features/planos-plantio/server";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    return authJson(await requestPlano("read", (await params).id));
  } catch (error) {
    return authFailure(error);
  }
}
