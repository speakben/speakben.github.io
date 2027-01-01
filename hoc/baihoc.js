"use strict";
// Nội dung bài học. Câu và nghĩa lấy từ chude.js; ở đây thêm cách tách câu và tình huống dùng.
// Mỗi dòng: câu tiếng Anh: [các cụm "tiếng Anh|nghĩa", tình huống]. Ghép các cụm lại phải ra đúng câu.
// Trong một chủ đề, mỗi tình huống chỉ được hợp với đúng một câu. Chạy nguon/kiem-bai.mjs sau khi sửa.
const BAI_HOC = {
  "Nice to meet you.": ["Nice|vui", "to meet|được gặp", "you|bạn", "Ai đó vừa nói tên với bạn. Hai người gặp nhau lần đầu."],
  "How are you today?": ["How are|thế nào", "you|bạn", "today|hôm nay", "Sáng nay bạn gặp người quen và muốn hỏi thăm sức khỏe."],
  "I'm good, thank you.": ["I'm|tôi thì", "good|khỏe, ổn", "thank you|cảm ơn bạn", "Có người hỏi: “How are you?”. Bạn đang khỏe."],
  "I'm from Vietnam.": ["I'm|tôi là người", "from|đến từ", "Vietnam|Việt Nam", "Có người hỏi: “Where are you from?” (Bạn từ đâu đến?)"],
  "See you tomorrow.": ["See|gặp", "you|bạn", "tomorrow|ngày mai", "Hết giờ làm, bạn chào đồng nghiệp ra về. Mai lại gặp."],

  "Sorry, I don't understand.": ["Sorry|xin lỗi", "I don't|tôi không", "understand|hiểu", "Bạn nghe rõ hết, nhưng không hiểu người ta nói gì."],
  "Can you say that again?": ["Can you|bạn có thể", "say that|nói câu đó", "again|lần nữa", "Xe chạy ồn quá, bạn muốn người kia nhắc lại một lần."],
  "Please speak slowly.": ["Please|làm ơn", "speak|nói", "slowly|chậm thôi", "Người kia nói nhanh như gió. Bạn muốn họ giảm tốc độ."],
  "What does it mean?": ["What does|cái gì", "it|nó", "mean|có nghĩa", "Bạn thấy một từ lạ trên bảng và muốn hỏi nghĩa."],
  "I speak a little English.": ["I speak|tôi nói", "a little|một chút", "English|tiếng Anh", "Có người hỏi: “Do you speak English?” (Bạn nói tiếng Anh được không?)"],

  "This is my family.": ["This is|đây là", "my|của tôi", "family|gia đình", "Bạn đưa ảnh chụp cả nhà cho bạn mới xem."],
  "I have two children.": ["I have|tôi có", "two|hai", "children|con, trẻ em", "Có người hỏi bạn có mấy cháu rồi."],
  "Dinner is ready.": ["Dinner|bữa tối", "is|thì, đã", "ready|sẵn sàng", "Bạn nấu xong và gọi cả nhà vào ăn."],
  "How was your day?": ["How was|đã thế nào", "your|của bạn", "day|ngày", "Chiều tối, người nhà vừa đi làm về. Bạn hỏi han."],
  "I'm a little tired.": ["I'm|tôi thì", "a little|hơi, một chút", "tired|mệt", "Cả ngày làm việc nhiều, người nhà hỏi bạn có sao không."],

  "What time is it?": ["What time|mấy giờ", "is|là", "it|lúc này", "Bạn quên đeo đồng hồ và muốn hỏi giờ."],
  "Are you free tomorrow?": ["Are you|bạn có", "free|rảnh", "tomorrow|ngày mai", "Bạn muốn rủ bạn mình đi chơi, trước hết hỏi lịch của họ."],
  "Let's meet at nine.": ["Let's|mình hãy", "meet|gặp nhau", "at nine|lúc chín giờ", "Hai người đang chọn giờ hẹn. Bạn đề nghị 9 giờ."],
  "I'll be there soon.": ["I'll be|tôi sẽ có mặt", "there|ở đó", "soon|sớm thôi", "Bạn đang trên đường. Bạn mình gọi hỏi: “Tới đâu rồi?”"],
  "Sorry, I'm late.": ["Sorry|xin lỗi", "I'm|tôi bị", "late|muộn", "Bạn vừa tới nơi, trễ mất 15 phút."],

  "Can I have a coffee, please?": ["Can I have|cho tôi xin", "a coffee|một ly cà phê", "please|làm ơn", "Nhân viên hỏi bạn uống gì."],
  "I'd like the chicken.": ["I'd like|tôi muốn", "the|cái, món", "chicken|thịt gà", "Nhân viên hỏi bạn chọn món ăn nào."],
  "No ice, please.": ["No|không", "ice|đá lạnh", "please|làm ơn", "Bạn bị đau họng nên không muốn nước quá lạnh."],
  "It's very delicious.": ["It's|nó thì", "very|rất", "delicious|ngon", "Đang ăn, đầu bếp tới hỏi bạn thấy thế nào."],
  "Can I have the bill?": ["Can I have|cho tôi xin", "the|cái, tờ", "bill|hóa đơn", "Bạn ăn xong và muốn trả tiền."],

  "How much is this?": ["How much|bao nhiêu tiền", "is|là", "this|cái này", "Bạn thích một món đồ nhưng không thấy ghi giá."],
  "I'm just looking, thanks.": ["I'm just|tôi chỉ đang", "looking|xem, nhìn", "thanks|cảm ơn", "Người bán hỏi cần giúp gì không. Bạn chưa định mua."],
  "Do you have a bigger one?": ["Do you have|bạn có", "a bigger|lớn hơn", "one|cái", "Cái áo này bị chật."],
  "Can I try it on?": ["Can I|tôi có thể", "try|thử", "it|nó", "on|lên người", "Bạn muốn vào phòng thay đồ xem áo có vừa không."],
  "I'll take this one.": ["I'll take|tôi sẽ lấy", "this|này", "one|cái", "Bạn đã ưng và quyết định mua."],

  "Excuse me, where is the toilet?": ["Excuse me|xin lỗi cho hỏi", "where is|ở đâu", "the toilet|nhà vệ sinh", "Bạn cần đi vệ sinh và hỏi một người lạ."],
  "Is it far from here?": ["Is it|nó có", "far|xa", "from here|từ đây", "Biết chỗ rồi, bạn muốn hỏi khoảng cách để tính đi bộ hay đi xe."],
  "Can you show me?": ["Can you|bạn có thể", "show|chỉ cho xem", "me|tôi", "Bạn đưa bản đồ ra, nhờ người ta chỉ vào đó."],
  "Turn left here, please.": ["Turn left|rẽ trái", "here|ở đây", "please|làm ơn", "Bạn ngồi trên taxi và muốn tài xế quẹo bên trái."],
  "I think I'm lost.": ["I think|tôi nghĩ", "I'm|tôi bị", "lost|lạc đường", "Đi mãi vẫn về chỗ cũ. Bạn nói với cảnh sát chuyện đang xảy ra."],

  "Here is my passport.": ["Here is|đây là", "my|của tôi", "passport|hộ chiếu", "Nhân viên sân bay cần xem giấy tờ của bạn."],
  "Where is gate five?": ["Where is|ở đâu", "gate|cổng", "five|số năm", "Vé ghi cổng 5 nhưng bạn không tìm thấy."],
  "I have a booking.": ["I have|tôi có", "a|một", "booking|lượt đặt trước", "Bạn tới quầy khách sạn, đã đặt phòng qua mạng."],
  "What time is breakfast?": ["What time|mấy giờ", "is|có, là", "breakfast|bữa sáng", "Sáng mai bạn muốn ăn ở khách sạn nên hỏi giờ."],
  "I'd like to check out.": ["I'd like|tôi muốn", "to check out|trả phòng", "Ngày cuối, bạn mang vali xuống quầy và trả chìa khóa."],

  "I don't feel well.": ["I don't|tôi không", "feel|cảm thấy", "well|khỏe", "Bạn khó chịu trong người, chưa rõ bệnh gì. Sếp hỏi bạn sao vậy."],
  "I have a headache.": ["I have|tôi bị, tôi có", "a|một", "headache|cơn đau đầu", "Dược sĩ hỏi bạn đau ở đâu. Bạn chỉ vào đầu."],
  "I need a doctor.": ["I need|tôi cần", "a|một", "doctor|bác sĩ", "Bệnh nặng hơn, bạn nhờ lễ tân gọi người tới khám."],
  "Where is the pharmacy?": ["Where is|ở đâu", "the|cái, chỗ", "pharmacy|nhà thuốc", "Bạn muốn đi mua thuốc nhưng không biết chỗ bán."],
  "Please help me.": ["Please|làm ơn", "help|giúp", "me|tôi", "Bạn bị ngã trên đường, không đứng dậy được. Có người đi tới."],

  "What do you do?": ["What|cái gì", "do you|bạn có", "do|làm", "Bạn muốn hỏi người mới quen làm nghề gì."],
  "I work for a small company.": ["I work for|tôi làm cho", "a small|một, nhỏ", "company|công ty", "Có người hỏi bạn đang làm ở đâu."],
  "I'm busy this morning.": ["I'm|tôi đang", "busy|bận", "this morning|sáng nay", "Đồng nghiệp rủ họp lúc 9 giờ sáng, mà bạn kín việc."],
  "I need your help.": ["I need|tôi cần", "your|của bạn", "help|sự giúp đỡ", "Việc này một mình bạn làm không nổi."],
  "It's almost finished.": ["It's|nó thì", "almost|gần như", "finished|xong", "Sếp hỏi bản báo cáo tới đâu rồi. Còn một chút nữa thôi."],

  "Hello, who is this?": ["Hello|a lô", "who is|là ai", "this|đây, đầu dây này", "Số lạ gọi tới. Bạn bắt máy và hỏi người gọi."],
  "Can you hear me?": ["Can you|bạn có thể", "hear|nghe", "me|tôi", "Sóng yếu, đầu bên kia im lặng. Bạn muốn biết họ có nghe không."],
  "I'll call you back.": ["I'll call|tôi sẽ gọi", "you|cho bạn", "back|lại", "Bạn đang lái xe, hẹn lát nữa nói chuyện điện thoại sau."],
  "Please send me a message.": ["Please|làm ơn", "send me|gửi cho tôi", "a message|một tin nhắn", "Bạn không tiện nghe máy cả ngày, muốn người kia nhắn bằng chữ."],
  "Just a moment, please.": ["Just|chỉ", "a moment|một lát", "please|làm ơn", "Đang nghe máy, bạn cần vài giây để lấy giấy bút."],

  "Welcome to our company.": ["Welcome|chào mừng", "to|đến với", "our|của chúng tôi", "company|công ty", "Khách vừa bước qua cửa công ty bạn."],
  "Please have a seat.": ["Please|xin mời", "have|có, dùng", "a seat|một chỗ ngồi", "Khách vào phòng họp và vẫn đang đứng."],
  "Would you like some tea?": ["Would you like|bạn có muốn", "some|một ít", "tea|trà", "Khách ngồi rồi. Bạn mời đồ uống."],
  "Let me show you around.": ["Let me|để tôi", "show you|chỉ cho bạn xem", "around|xung quanh", "Bạn muốn đưa khách đi tham quan nhà xưởng."],
  "Thank you for coming.": ["Thank you|cảm ơn bạn", "for|vì", "coming|đã đến", "Họp xong, bạn tiễn khách ra cửa."]
};
// Bài 1 và 2 học hai câu mới, bài 3 học câu cuối rồi ôn cả chặng, phần 4 là nói thật với gia sư.
const TEN_BAI = ["Hai câu đầu tiên", "Hai câu tiếp theo", "Câu cuối và ôn cả chặng"];
const CHANG = CHU_DE.map(cd => ({ id: cd.id, ten: cd.ten, cau: cd.cau.map(([en, vi]) => {
  const b = BAI_HOC[en], manh = b.slice(0, -1).map(x => x.split("|")); return { en, vi, manh, canh: b[b.length - 1] }; }) }));
