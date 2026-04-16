/**
 * File này chứa bản vá (patch) cho lỗi Pointer Event trong môi trường phát hiện (Dev).
 * Lỗi: NotFoundError: Failed to execute 'releasePointerCapture' on 'Element': 
 * No active pointer with the given id is found.
 * 
 * Bản vá này ghi đè phương thức releasePointerCapture của trình duyệt để kiểm tra 
 * xem phần tử có thực sự đang giữ capture của pointerId đó hay không trước khi 
 * thực hiện thao tác giải phóng.
 */

if (typeof window !== "undefined") {
  const originalReleasePointerCapture = Element.prototype.releasePointerCapture;
  
  Element.prototype.releasePointerCapture = function(pointerId: number) {
    // Chỉ thực hiện giải phóng nếu phần tử đang giữ capture cho pointerId này
    if (this.hasPointerCapture(pointerId)) {
      originalReleasePointerCapture.call(this, pointerId);
    }
    // Nếu không, bỏ qua trong yên lặng thay vì ném ra lỗi NotFoundError
  };
}
