"use strict";
const TEN_TRANG = "SpeakBen"; // đổi tên trang ở đây, và ở hai chỗ trong <head> của index.html
// Lộ trình cho người mất gốc, đi từ trên xuống. Không đổi "id": tiến độ đã lưu dựa vào câu tiếng Anh, chủ đề đang chọn dựa vào id.
const CHU_DE = [
  { id: "chao", nhom: "Hằng ngày", ten: "Chào hỏi, giới thiệu", cau: [
    ["Nice to meet you.", "Rất vui được gặp bạn."], ["How are you today?", "Hôm nay bạn thế nào?"], ["I'm good, thank you.", "Tôi khỏe, cảm ơn bạn."],
    ["I'm from Vietnam.", "Tôi đến từ Việt Nam."], ["See you tomorrow.", "Hẹn gặp bạn ngày mai."]] },
  { id: "khong-hieu", nhom: "Hằng ngày", ten: "Khi nghe không kịp", cau: [
    ["Sorry, I don't understand.", "Xin lỗi, tôi không hiểu."], ["Can you say that again?", "Bạn nói lại được không?"], ["Please speak slowly.", "Xin hãy nói chậm thôi."],
    ["What does it mean?", "Cái đó nghĩa là gì?"], ["I speak a little English.", "Tôi nói được một chút tiếng Anh."]] },
  { id: "gia-dinh", nhom: "Hằng ngày", ten: "Gia đình", cau: [
    ["This is my family.", "Đây là gia đình tôi."], ["I have two children.", "Tôi có hai con."], ["Dinner is ready.", "Cơm tối xong rồi."],
    ["How was your day?", "Hôm nay của bạn thế nào?"], ["I'm a little tired.", "Tôi hơi mệt."]] },
  { id: "thoi-gian", nhom: "Hằng ngày", ten: "Giờ giấc, hẹn gặp", cau: [
    ["What time is it?", "Mấy giờ rồi?"], ["Are you free tomorrow?", "Ngày mai bạn rảnh không?"], ["Let's meet at nine.", "Mình gặp nhau lúc chín giờ nhé."],
    ["I'll be there soon.", "Tôi sắp đến rồi."], ["Sorry, I'm late.", "Xin lỗi, tôi đến muộn."]] },
  { id: "goi-mon", nhom: "Ăn uống, mua sắm", ten: "Gọi món ở quán", cau: [
    ["Can I have a coffee, please?", "Cho tôi một ly cà phê."], ["I'd like the chicken.", "Cho tôi món gà."], ["No ice, please.", "Không đá nhé."],
    ["It's very delicious.", "Món này ngon lắm."], ["Can I have the bill?", "Cho tôi tính tiền."]] },
  { id: "mua-sam", nhom: "Ăn uống, mua sắm", ten: "Mua sắm, hỏi giá", cau: [
    ["How much is this?", "Cái này bao nhiêu tiền?"], ["I'm just looking, thanks.", "Tôi chỉ xem thôi, cảm ơn."], ["Do you have a bigger one?", "Có cái nào lớn hơn không?"],
    ["Can I try it on?", "Tôi mặc thử được không?"], ["I'll take this one.", "Tôi lấy cái này."]] },
  { id: "hoi-duong", nhom: "Đi lại, du lịch", ten: "Hỏi đường", cau: [
    ["Excuse me, where is the toilet?", "Xin lỗi, nhà vệ sinh ở đâu?"], ["Is it far from here?", "Có xa đây không?"], ["Can you show me?", "Bạn chỉ cho tôi được không?"],
    ["Turn left here, please.", "Làm ơn rẽ trái ở đây."], ["I think I'm lost.", "Hình như tôi bị lạc."]] },
  { id: "san-bay", nhom: "Đi lại, du lịch", ten: "Sân bay, khách sạn", cau: [
    ["Here is my passport.", "Hộ chiếu của tôi đây."], ["Where is gate five?", "Cổng số năm ở đâu?"], ["I have a booking.", "Tôi có đặt phòng rồi."],
    ["What time is breakfast?", "Mấy giờ có bữa sáng?"], ["I'd like to check out.", "Tôi muốn trả phòng."]] },
  { id: "suc-khoe", nhom: "Đi lại, du lịch", ten: "Khi không khỏe", cau: [
    ["I don't feel well.", "Tôi thấy không khỏe."], ["I have a headache.", "Tôi bị đau đầu."], ["I need a doctor.", "Tôi cần gặp bác sĩ."],
    ["Where is the pharmacy?", "Nhà thuốc ở đâu?"], ["Please help me.", "Làm ơn giúp tôi."]] },
  { id: "cong-viec", nhom: "Công việc", ten: "Nói về công việc", cau: [
    ["What do you do?", "Bạn làm nghề gì?"], ["I work for a small company.", "Tôi làm ở một công ty nhỏ."], ["I'm busy this morning.", "Sáng nay tôi bận."],
    ["I need your help.", "Tôi cần bạn giúp."], ["It's almost finished.", "Gần xong rồi."]] },
  { id: "dien-thoai", nhom: "Công việc", ten: "Gọi điện thoại", cau: [
    ["Hello, who is this?", "A lô, ai đấy ạ?"], ["Can you hear me?", "Bạn nghe rõ không?"], ["I'll call you back.", "Tôi sẽ gọi lại cho bạn."],
    ["Please send me a message.", "Nhắn tin cho tôi nhé."], ["Just a moment, please.", "Xin chờ một chút."]] },
  { id: "tiep-khach", nhom: "Công việc", ten: "Tiếp khách", cau: [
    ["Welcome to our company.", "Chào mừng đến công ty chúng tôi."], ["Please have a seat.", "Mời bạn ngồi."], ["Would you like some tea?", "Bạn dùng trà nhé?"],
    ["Let me show you around.", "Để tôi dẫn bạn đi xem."], ["Thank you for coming.", "Cảm ơn bạn đã đến."]] }
];
const TU_DO = { id: "tu-do", ten: "Chuyện gì cũng được", cau: [] };
