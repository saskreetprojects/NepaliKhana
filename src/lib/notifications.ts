import { prisma } from "@/lib/prisma";

export function notifyAdmins(title: string, message: string, href?: string) {
  return prisma.notification.create({
    data: {
      audience: "ADMIN",
      title,
      message,
      href,
    },
  });
}

export function notifyCustomer(
  recipientUserId: string,
  title: string,
  message: string,
  href?: string,
) {
  return prisma.notification.create({
    data: {
      audience: "CUSTOMER",
      recipientUserId,
      title,
      message,
      href,
    },
  });
}
