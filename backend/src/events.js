// Real-time event emission helpers.
// `availability:changed` is public per equipment room; `loan:statusChanged` is private per student.
let io = null;

export function bindIo(server) { io = server; }

export function emitAvailabilityChanged(equipmentId, { totalQuantity, availableNow, reason }) {
  if (!io) return;
  const payload = {
    equipmentId,
    totalQuantity,
    availableNow,
    reason,
    at: new Date().toISOString(),
  };
  io.to(`equipment:${equipmentId}`).emit('availability:changed', payload);
  // Lightweight firehose for the list page
  io.emit('availability:changed:summary', { equipmentId, availableNow });
}

export function emitLoanStatusChanged(loan, from, to) {
  if (!io) return;
  const payload = {
    loanId:      loan.id,
    equipmentId: loan.equipment_id,
    from,
    to,
    quantity:    loan.quantity,
    startTime:   loan.start_time,
    endTime:     loan.end_time,
    at:          new Date().toISOString(),
  };
  // the owning student (private room) + the staff/admin firehose
  io.to(`user:${loan.student_id}`).emit('loan:statusChanged', payload);
  io.to('loans:all').emit('loan:statusChanged', payload);
}
