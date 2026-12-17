# Tecmo World Cup Soccer & You

Trang cộng đồng tiếng Việt tại https://tecmoworldcupsoccerandyou.github.io/Tecmo_Soccer/ . Đặc tả và lộ trình trong [PROJECT_SPEC.md](PROJECT_SPEC.md). Nhánh main chứa mã nguồn, thư mục docs chứa bản xuất bản tự động phục vụ bởi GitHub Pages khi đẩy cập nhật vào main.

## Lần đầu

1. Chủ kho vào **Settings → Pages → Build and deployment → Source → Deploy from a branch**, chọn **main**, **/docs**, bấm **Save**. Kiểm tra lần chạy pages build and deployment trong Actions.
2. Dùng GitHub Desktop, chọn File → Clone repository và chọn Tecmo_Soccer. Cài Python 3.10 trở lên. Tại thư mục kho mở Terminal và chạy các lệnh dưới đây. Trên Windows có thể thay python bằng py.
3. Chỉ cấp quyền Write cho cộng tác viên tin cậy trong Settings → Collaborators. Ưu tiên thay đổi trên nhánh riêng và duyệt pull request. Khách chỉ đọc website. Việc xuất bản do GitHub xác thực.

```sh
python -m pip install -r requirements.txt
python build.py
python -m unittest discover tests
node tests/stats.mjs
```

Node 20+ chỉ dùng để kiểm thử. Trang chạy bằng HTML/CSS/JS, không cần máy chủ ứng dụng. Chỉ cần Pillow khi muốn tạo lại tranh bằng tools/art.py. Không sửa docs trực tiếp vì mỗi lần build sẽ tạo lại toàn bộ thư mục.

## Cập nhật bằng bảng tính

Giữ file Excel gốc bên ngoài kho. Chỉ nhập dữ liệu được phép công khai, kể cả tên, nội dung trích dẫn và URL. Đừng đưa mật khẩu, dữ liệu cá nhân, file nguồn hoặc bản sao lưu lên GitHub. Trước khi làm, chọn Fetch origin và Pull trong GitHub Desktop. Sao chép một dòng tiêu đề bên dưới vào bảng tính, mỗi trường một cột. CSV ở dạng UTF-8, phân cách bằng dấu phẩy, chấm phẩy hoặc tab. Với XLSX dùng trang hiện hành hoặc thêm --sheet "Tên trang". Dán giá trị thay cho công thức và dùng văn bản cho ID. Bỏ các hàng tiêu đề phụ và cột không dùng.

| Loại | Cột |
|---|---|
| players | id,name,aliases,image,bio,style |
| teams | id,name |
| events | id,name,date,end,season,type,format,players,teams,champion,cup,points,order,image |
| matches | id,date,a,b,x,y,event,round,teamA,teamB,youtube |
| posts | id,date,title,author,summary,body,category,players,event,match,tags,facebook,youtube,image,featured,research |
| videos | id,date,title,youtube,match,post,players,event,round |
| history | id,date,title,body,image,match,event,players |
| references | id,date,type,x,y,source |

- Nhập theo thứ tự trong bảng. ID duy nhất mỗi loại dùng chữ thường không dấu, số, gạch ngang hoặc gạch dưới. Các trường match, post dùng ID. Các trường a,b,champion,teamA,teamB,event nhận ID hoặc tên duy nhất. Tên game thủ được đối chiếu cả aliases, bỏ dấu và không phân biệt hoa thường. Giữ nguyên ID khi đổi tên.
- Dùng dấu | giữa nhiều giá trị trong players, aliases, teams, tags, points và order. Mỗi mùa là một event. Các cột type, category và round là văn bản tự chọn. Đánh dấu cup, featured, research bằng 1 hoặc 0. Dùng research cho bài bình luận và nghiên cứu.
- Ngày dùng YYYY-MM-DD hoặc DD/MM/YYYY. Trận đấu cần a,b là hai game thủ, x,y là số bàn tương ứng hoặc thay cả hai cột bằng Tỷ số dạng 2-1. Để trống cả hai nếu chưa đấu. Không nhập tỷ số luân lưu thay cho bàn thắng. ID tự sinh theo ngày, cặp có thứ tự, giải và vòng. Khi đá nhiều trận cùng cặp một ngày, hãy nhập ID riêng cho từng trận. Đối chiếu số dòng trùng và lịch thi đấu trước khi lưu.
- Bài Facebook nhận các tên cột Ngày đăng, Tác giả, Trích đoạn, Link. Cần URL bài cụ thể dạng /groups/.../posts/.../ hoặc permalink. Giữ URL gốc, dùng mã bài để chống trùng. Thiếu tiêu đề sẽ lấy 90 ký tự đầu. Chỉ dùng body và image đã được cho phép. Video dùng URL HTTPS YouTube xem trực tiếp, có thể thêm t=90s. Bảng references nhập từng trận thực tế với nguồn HTTPS, type là World Cup hoặc EURO.
- Hình dùng URL HTTPS hoặc đường dẫn assets/ten-anh.webp sau khi chép ảnh vào assets. Chỉnh tên trang, liên kết, elo và k trong data/site.json. Logo ở assets/logo.svg.

### Kiểm tra trước khi lưu

Thay duong-dan.xlsx bằng đường dẫn thật. Đổi matches thành loại cần nhập. Xem các cột được nhận diện và số thêm mới, cập nhật, trùng, xóa, lỗi. Lỗi sẽ chặn lưu. Mở http://localhost:8000/Tecmo_Soccer/ sau khi chạy máy chủ bên dưới, dừng bằng Ctrl+C.

```sh
python manage.py matches "duong-dan.xlsx"
python -m http.server 8000 --bind 127.0.0.1 --directory preview
```

Sau khi kiểm tra, chạy lại lệnh nhập có thêm --apply. Muốn sửa, thêm --update ở cả hai lần, cùng ID hoặc URL Facebook. Ô trống khi cập nhật sẽ giữ giá trị cũ. Để xóa, tạo bảng chỉ có cột id và thêm --delete ở cả hai lần. Xóa liên kết phụ thuộc trước. Muốn xóa một trường, chỉnh data/site.json rồi chạy python build.py. Chỉ sử dụng file tin cậy.

```sh
python manage.py matches "duong-dan.xlsx" --apply
```

Lệnh lưu tự sao lưu site-*.bak cục bộ và tạo lại docs. Để khôi phục, chép bản sao lưu đè lên data/site.json rồi chạy python build.py. Có thể dùng Revert trong lịch sử GitHub Desktop. Xem lại Changes, chọn đúng các tệp dữ liệu công khai, tài sản và docs, Commit rồi Push origin. Pages tự xuất bản sau khi main thay đổi. Nếu sửa tay mã nguồn hoặc JSON luôn chạy lại python build.py trước khi commit. Không cần cập nhật bảng điểm bằng tay.

## Quy ước

stats.js tính theo ngày tăng dần, cùng ngày theo thứ tự dòng trong JSON. Elo mặc định 1500, K 32, không làm tròn giữa các trận. Điểm kỳ vọng = 1/(1+10^((điểm đối thủ − điểm mình)/400)). Điểm mới = điểm cũ + K × (kết quả − kỳ vọng), kết quả thắng/hòa/thua là 1/0,5/0. Bộ lọc thống kê không cắt lịch sử Elo. League mặc định points 3|1|0 và order pts|gd|h2h (điểm, hiệu số, điểm đối đầu nhóm đồng hạng), có thể dùng g và w cho bàn thắng và số trận thắng. Giữ thứ tự danh sách khi còn bằng nhau. Kỷ lục hiển thị tối đa ba trường hợp đồng hạng. Nhà vô địch lấy từ champion do ban tổ chức xác nhận. Radar dùng tỷ lệ thắng, bất bại, sạch lưới và tỷ lệ so với giá trị lớn nhất trong cặp cho bàn thắng, hiệu số dương. So sánh phân bố bằng 1 trừ nửa tổng chênh lệch tuyệt đối các tần suất.

Đã nhập 818 trận theo thứ tự bảng Tổng hợp trận đấu ngày 15/12/2026. Mã th-N tương ứng dòng N trong bảng. Năm lấy theo mùa giải. Không có ngày cụ thể. Ba mùa hai nhóm dùng chung mã giải, otherChampion ghi người vô địch đồng bằng. Chỉ tính danh hiệu có trong bảng trận đấu. Không nhập lại các bảng đối chiếu. Dữ liệu minh họa trong tests chỉ dùng kiểm thử. Chưa có CMS trực tuyến, đồng bộ Facebook, hoặc nguồn dữ liệu bóng đá thực. Khi nâng cấp, sao lưu dữ liệu và kiểm tra lại các cột, các bài kiểm thử và giao diện trước khi xuất bản.

Để xuất bản xem thử ngoại tuyến với dữ liệu hiện có, chạy python tools/offline.py sau bước build rồi mở preview/Tecmo-Vietnam.html trong trình duyệt. Tệp này nhúng giao diện, logo, ảnh sân cỏ và dữ liệu. Các ảnh bổ sung và video bên ngoài cần kết nối mạng hoặc thư mục ảnh tương ứng. Chỉ dùng bản docs cho GitHub Pages.
