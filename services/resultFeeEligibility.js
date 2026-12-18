export function getOutstandingResultFees(results, payments) {
  const assessedFees = results.reduce((highest, result) => {
    const assignedFees =
      (Number(result.school_fees_current) || 0) +
      (Number(result.school_fees_arrears) || 0);
    return Math.max(highest, assignedFees);
  }, 0);

  const eligiblePayments = payments.filter(
    (payment) => payment.status !== "Pending",
  );
  const amountPaid = eligiblePayments.reduce(
    (total, payment) =>
      total + (Number(payment.amount_paid ?? payment.total_amount) || 0),
    0,
  );

  if (assessedFees > 0) {
    return Math.max(0, assessedFees - amountPaid);
  }

  const latestPayment = [...payments].sort((a, b) =>
    new Date(b.payment_date || b.created_date || 0).getTime() -
      new Date(a.payment_date || a.created_date || 0).getTime(),
  )[0];
  return Number(latestPayment?.balance) || 0;
}
