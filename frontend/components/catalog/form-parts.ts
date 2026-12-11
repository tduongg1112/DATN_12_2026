/**
 * Khung chung của form S2 (bệnh) và S5 (loại cây) theo v4 Figma D4, D7: từ 1024 hai cột 2 : 1
 * (thẻ chính bên trái, thẻ phụ bên phải, các thẻ cùng hàng bằng đáy), dưới 1024 một cột. Thẻ
 * bo 28, padding 28 từ 768 (dưới 768 giữ padding thẻ 20). Khoảng cách giữa các thẻ 24 (mobile 20).
 */
export const FORM_GRID_CLASS =
  "grid grid-cols-1 gap-5 md:gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]"

export const FORM_CARD_CLASS = "min-w-0 rounded-2xl md:p-7"
