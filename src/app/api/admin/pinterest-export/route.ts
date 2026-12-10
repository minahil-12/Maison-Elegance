import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/cms/auth";
import { readCMSDatabase } from "@/lib/cms/store";
import { exportPinterestCsv } from "@/lib/pinterest";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = readCMSDatabase();
  const csv = exportPinterestCsv(db.articles);

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition":
        'attachment; filename="maison-elegance-pinterest-pins.csv"',
    },
  });
}
