# Thiệp cưới xấp giấy

## Chạy
    npm install
    npm start        # mở địa chỉ hiện trong terminal
    npm run watch    # khi sửa SCSS

## Chỉnh sửa
- Nội dung, thêm trang: index.html (mỗi trang là một <section class="sheet">)
- Ảnh cưới: assets/images/gallery/ (đổi đường dẫn trong index.html)
- Ảnh nền giấy: assets/images/paper.jpg
- Nơi nhận xác nhận tham dự: endpoint trong assets/js/config.js (để trống = không gửi đi đâu)
- Hiệu ứng lật: assets/js/modules/cards.js

npx sass --watch src/scss/main.scss:assets/css/main.css