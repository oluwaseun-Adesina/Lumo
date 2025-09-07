import { Request, Response } from "express";
import PDFDocument from "pdfkit";
import { prisma } from "../config/prisma";
import { AppError } from "../utils/error";

export const getTransactions = async (req: Request, res: Response) => {
    if (!req.user) {
        throw new AppError("Unauthorized", 401);
    }
    const {type, status, startDate, endDate} = req.query;

    const filters: any = { userId: req.user.id };

    if (type) {
        filters.type = type;
    }
    if (status) {
        filters.status = status;
    }
    if (startDate) {
        filters.createdAt = { ...filters.createdAt, gte: new Date(startDate as string) };
    }
    if (endDate) {
        filters.createdAt = { ...filters.createdAt, lte: new Date(endDate as string) };
    }

    const transactions = await prisma.transaction.findMany({
        where: filters,
        orderBy: { createdAt: 'desc' }
    });
    res.json(transactions);
};


export const getTransactionById = async (req: Request, res: Response) => {
    if (!req.user) {
        throw new AppError("Unauthorized", 401);
    } 
    const { id } = req.params;
    const transaction = await prisma.transaction.findFirst({
        where: { id, userId: req.user.id },
    });
    if (!transaction) {
        throw new AppError("Transaction not found", 404);
    }
    res.json(transaction);
};

export const downloadTransactionReport = async (req: Request, res: Response) => {
    if (!req.user) {
        throw new AppError("Unauthorized", 401);
    }
    const transactions = await prisma.transaction.findMany({
        where: { userId: req.user.id },
        orderBy: { createdAt: 'desc' }
    });

    const doc = new PDFDocument();
    let filename = `Transaction_Report_${new Date().toISOString().split('T')[0]}.pdf`;

    res.setHeader('Content-disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-type', 'application/pdf');

    doc.pipe(res);
    doc.fontSize(25).text('Transaction Report', { align: 'center' });
    doc.moveDown();

    transactions.forEach(tx => {
        doc.fontSize(12).text(`ID: ${tx.id}`);
        doc.text(`Amount: ${tx.amount}`);
        doc.text(`Date: ${tx.createdAt}`);
        doc.moveDown();
    });

    doc.end();

    doc.on('error', (err) => {
        console.error('Error generating PDF:', err);
        res.status(500).send('Error generating PDF');
    });

    doc.on('finish', () => {
        console.log('PDF generated successfully');
    });
};

export const downloadTransactionPdf = async (req: Request, res: Response) => {
    if (!req.user) {
        throw new AppError("Unauthorized", 401);
    }
    const { id } = req.params;
    const transaction = await prisma.transaction.findFirst({
        where: { id, userId: req.user.id },
        include: { user: true }
    });

    if (!transaction) {
        throw new AppError("Transaction not found", 404);
    }   
    
    // Setup PDF
    const doc = new PDFDocument({ margin: 50 });
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename=transaction-${transaction.id}.pdf`
  );

  doc.pipe(res);

  // 🔹 Header
  doc
    .fontSize(22)
    .fillColor("#2E86DE")
    .text("Lumo", { align: "center" });
  doc
    .fontSize(12)
    .fillColor("black")
    .text("Secure. Fast. Reliable Fintech", { align: "center" });
  doc.moveDown(2);

  // 🔹 Title
  doc
    .fontSize(16)
    .fillColor("#000")
    .text("Transaction Receipt", { align: "center" })
    .moveDown(1);

  // 🔹 Transaction Info in Table-like Layout
  const lineHeight = 20;
  const startX = 50;
  const startY = doc.y;

  const rows: [string, string][] = [
    ["Transaction ID", transaction.id],
    ["User", transaction.user.email],
    ["Type", transaction.type],
    ["Amount", `${transaction.amount} ${transaction.currency}`],
    ["Status", transaction.status],
    ["Date", transaction.createdAt.toLocaleString()],
  ];

  rows.forEach(([label, value], i) => {
    const y = startY + i * lineHeight;

    // label
    doc.font("Helvetica-Bold").fontSize(12).text(label, startX, y, {
      continued: true,
    });

    // value
    doc.font("Helvetica").fontSize(12).text(`: ${value}`);
    doc.moveTo(startX, y + 15).lineTo(550, y + 15).strokeColor("#ddd").stroke();
  });

  // 🔹 Metadata if available
  if (transaction.meta) {
    doc.moveDown(2).font("Helvetica-Bold").text("Additional Details:");
    doc.font("Helvetica").fontSize(11).text(JSON.stringify(transaction.meta, null, 2), {
      width: 500,
    });
  }

  // 🔹 Footer
  doc.moveDown(3);
  doc
    .fontSize(10)
    .fillColor("gray")
    .text("Thank you for using Lumo 💙", { align: "center" });
  doc
    .fontSize(9)
    .fillColor("gray")
    .text("This receipt was generated electronically and is valid without signature.", {
      align: "center",
    });

  doc.end();
};
