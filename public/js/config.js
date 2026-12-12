window.SADC_CONFIG = {
  brand: "SADC",
  tagline: "Mặc chất riêng. Sống theo cách bạn.",
  announcement: "TỰ TIN VỚI CHẤT RIÊNG · SADC CLOTHING",
  shippingNote: "Giao hàng toàn quốc · Hỗ trợ đổi trả trong 7 ngày",
  // Thay các thông tin bên dưới khi bạn sẵn sàng công khai thông tin liên hệ.
  email: "",
  phone: "",
  address: "",
  instagram: "",
  tiktok: "",
  facebook: "",

  // TRANG CHỦ — nội dung mẫu. Các mục bên dưới có thể sửa trực tiếp.
  home: {
    // Đổi ảnh banner bằng tên tệp trong public/assets/banners/.
    hero: {
      image: "sadc-street-cobalt.webp",
      alt: "Người mẫu mặc áo khoác track đen trong cầu thang ánh xanh ở Sài Gòn",
      label: "SADC Studio / Sài Gòn",
      title: "Bắt nhịp",
      accent: "đường phố.",
      description: "Áo khoác track, phom rộng và những lớp đồ nhẹ cho một ngày đi từ hẻm nhỏ tới phố khuya.",
      action: "Khám phá sản phẩm",
      url: "/san-pham.html"
    },
    // ID chọn thứ tự hiển thị từng dãy, lấy từ public/js/products.js.
    shelves: {
      arrivals: {
        title: "Mới lên kệ",
        productIds: ["u05", "m03", "w04", "m02", "a05"],
        action: "Xem quần áo mới",
        url: "/san-pham.html?chon=moi"
      },
      essentials: {
        title: "Mặc mỗi ngày",
        productIds: ["u01", "u02", "m04", "w01", "m01", "w05"],
        action: "Xem tất cả quần áo",
        url: "/san-pham.html"
      }
    },
    // Lối tắt dưới banner. URL có thể dẫn tới nhóm hàng hoặc trang phụ kiện.
    categories: [
      { name: "Đồ nam", image: "nam-ao-khoac-track.webp", url: "/san-pham.html?nhom=Nam" },
      { name: "Đồ nữ", image: "nu-baby-tee.webp", url: "/san-pham.html?nhom=Nữ" },
      { name: "Unisex", image: "unisex-hoodie.webp", url: "/san-pham.html?nhom=Unisex" },
      { name: "Phụ kiện", image: "pk-mu-luoi-trai.webp", url: "/phu-kien.html" }
    ],
    // Hai khối khám phá danh mục nằm giữa các dãy sản phẩm.
    departments: [
      {
        name: "Đồ nam",
        group: "Nam",
        image: "nam-quan-cargo.webp",
        description: "Áo boxy, track jacket và quần cargo cho lịch trình từ sáng đến tối.",
        shortcuts: ["Áo thun", "Áo khoác", "Quần"]
      },
      {
        name: "Đồ nữ",
        group: "Nữ",
        image: "nu-quan-ong-rong.webp",
        description: "Baby tee, áo nỉ và quần ống rộng để đổi cách phối trong tuần.",
        shortcuts: ["Áo thun", "Áo nỉ", "Quần"]
      }
    ],
    // Câu chuyện mẫu dùng ở Trang chủ và Về SADC. Ảnh chỉ xuất hiện ở trang Về SADC.
    story: {
      title: "Từ hẻm nhỏ ra phố lớn.",
      image: "sadc-street-lime.webp",
      imageAlt: "Người mẫu mặc hoodie xám và quần cargo trên dốc bê tông Sài Gòn",
      paragraphs: [
        "SADC lấy cảm hứng từ nhịp sống Sài Gòn, từ những chuyến xe buổi sáng đến các cuộc hẹn tự phát sau giờ làm.",
        "Tủ đồ của studio bắt đầu từ vài món dễ mặc cùng nhau. Một chiếc áo rộng vừa đủ, một chiếc quần dễ di chuyển và một lớp khoác cho lúc trời đổi ý."
      ]
    },
    // Nội dung trợ giúp mẫu. Cập nhật câu trả lời về đặt hàng khi shop vận hành.
    faqs: [
      {
        question: "Chọn size thế nào nếu mình thích mặc rộng?",
        answer: "Với áo dáng boxy hoặc oversize, hãy thử size bạn thường mặc trước. Nếu muốn mặc nhiều lớp, hãy đo ngang ngực một chiếc áo bạn thấy vừa rồi đối chiếu với số đo của mẫu bạn định mua."
      },
      {
        question: "Có thể bắt đầu phối streetwear từ những món nào?",
        answer: "Thử áo thun trơn với quần ống rộng, rồi thêm hoodie hoặc áo khoác track. Một chiếc mũ hoặc đôi sneaker có màu khác là đủ để tạo điểm nhấn."
      },
      {
        question: "Giặt áo in và hoodie như thế nào?",
        answer: "Ưu tiên hướng dẫn trên nhãn của từng món. Với áo in, lộn mặt trái trước khi giặt và tránh ủi trực tiếp lên hình in."
      },
      {
        question: "Mình có thể đặt hàng ngay trên website không?",
        answer: "Website đang chạy ở chế độ thử nghiệm. Bạn có thể thêm sản phẩm vào giỏ và tạo đơn mẫu. Đơn mẫu được lưu trên trình duyệt của bạn."
      }
    ]
  },

  // PHỐI ĐỒ — nội dung mẫu cho phoi-do.html. productIds lấy từ public/js/products.js.
  lookbook: {
    description: "Gợi ý phối streetwear từ những món có trong danh mục SADC. Chọn một món để xem giá, màu và size.",
    looks: [
      {
        title: "Qua phố sau mưa",
        description: "Mặc hoodie xám với quần track đen, rồi thêm một đôi sneaker trắng để bộ đồ tối màu có điểm sáng.",
        productIds: ["u02", "u03"],
        url: "/san-pham.html?nhom=Unisex",
        action: "Xem đồ Unisex"
      },
      {
        title: "Tan ca, lên phố",
        description: "Khoác track jacket ngoài áo thun trắng và phối với quần cargo. Để áo khoác mở nếu muốn thấy rõ từng lớp.",
        productIds: ["m03", "m04"],
        url: "/san-pham.html?nhom=Nam",
        action: "Xem đồ nam"
      },
      {
        title: "Cuối tuần thảnh thơi",
        description: "Phối baby tee gọn với quần ống rộng để cân tỷ lệ. Thêm một chiếc túi đeo vai nhỏ cho buổi cà phê hoặc dạo phố.",
        productIds: ["w01", "w05"],
        url: "/san-pham.html?nhom=Nữ",
        action: "Xem đồ nữ"
      }
    ]
  }
};
