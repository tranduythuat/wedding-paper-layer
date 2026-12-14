// Cấu hình trung tâm.
export default {
  rsvp: {
    // Để trống = chế độ mock (chỉ log ra console). Điền URL API / Google Apps Script khi triển khai.
    endpoint: '',
    messages: {
      loading: 'Đang gửi...',
      success: 'Cảm ơn bạn đã xác nhận!',
      error: 'Gửi không thành công, vui lòng thử lại.',
      invalidName: 'Vui lòng nhập họ tên.',
      invalidAttendance: 'Vui lòng chọn tham dự hoặc không.',
    },
  },
};
