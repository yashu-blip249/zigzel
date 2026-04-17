import { db } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ApplicationActions } from "./application-actions";

export const dynamic = "force-dynamic";

export default async function SellerApplicationsPage() {
  const applications = await db.sellerApplication.findMany({
    where: { status: "pending" },
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { name: true, email: true } },
    },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Seller Applications</h1>

      {applications.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-gray-500">No pending applications.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => (
            <Card key={app.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>{app.storeName}</CardTitle>
                  <Badge variant="warning">Pending</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <dl className="grid gap-4 sm:grid-cols-2 text-sm">
                  <div>
                    <dt className="text-gray-500">Applicant</dt>
                    <dd className="font-medium">
                      {app.user.name ?? app.user.email}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-gray-500">Email</dt>
                    <dd className="font-medium">{app.user.email}</dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-gray-500">Bio</dt>
                    <dd className="font-medium">{app.bio}</dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-gray-500">Reason</dt>
                    <dd className="font-medium">{app.reason}</dd>
                  </div>
                  {app.sampleLinks.length > 0 && (
                    <div className="sm:col-span-2">
                      <dt className="text-gray-500">Sample Links</dt>
                      <dd className="space-y-1">
                        {app.sampleLinks.map((link) => (
                          <a
                            key={link}
                            href={link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block text-sm text-emerald-700 hover:underline"
                          >
                            {link}
                          </a>
                        ))}
                      </dd>
                    </div>
                  )}
                  <div>
                    <dt className="text-gray-500">Applied</dt>
                    <dd className="font-medium">
                      {formatDate(app.createdAt)}
                    </dd>
                  </div>
                </dl>

                <ApplicationActions applicationId={app.id} />
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
