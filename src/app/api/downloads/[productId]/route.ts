import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/session';
import path from 'path';
import { promises as fs } from 'fs';

// GET — скачать файл товара (только владелец)
export async function GET(
  _req: NextRequest,
  { params }: { params: { productId: string } }
) {
  const session = await getSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Не авторизован' }, { status: 401 });
  }

  const product = await prisma.product.findUnique({
    where: { id: params.productId },
    select: { id: true, fileUrl: true, fileName: true, fileExt: true, title: true },
  });
  if (!product) {
    return NextResponse.json({ error: 'Товар не найден' }, { status: 404 });
  }

  // Проверяем, что пользователь купил товар
  const owned = await prisma.orderItem.findFirst({
    where: { productId: product.id, order: { userId: session.user.id } },
  });
  // Админ может скачивать всё
  const isAdmin = session.user.role === 'ADMIN';
  if (!owned && !isAdmin) {
    return NextResponse.json({ error: 'Товар не приобретён' }, { status: 403 });
  }

  // fileUrl хранится как путь относительно /public
  const filePath = path.join(process.cwd(), 'public', product.fileUrl);
  try {
    const buffer = await fs.readFile(filePath);
    // Логируем скачивание
    await prisma.download.create({
      data: { userId: session.user.id, productId: product.id },
    });

    const downloadName = `${product.fileName || 'download'}.${product.fileExt || 'zip'}`;
    return new NextResponse(buffer, {
      headers: {
        'Content-Type': 'application/octet-stream',
        'Content-Disposition': `attachment; filename="${encodeURIComponent(downloadName)}"`,
        'Content-Length': buffer.length.toString(),
      },
    });
  } catch {
    return NextResponse.json(
      { error: 'Файл недоступен. Обратитесь к менеджеру магазина.' },
      { status: 404 }
    );
  }
}
