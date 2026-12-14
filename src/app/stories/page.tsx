import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { AppShell } from "@/components/Navigation";
import { Story } from "@/lib/data";
import { BookOpen, Clock, ChevronRight, Search, Loader2 } from "lucide-react";

export const SAMPLE_STORIES: Story[] = [
  {
    id: "sample-1",
    titleKh: "ការជួបជុំ",
    titleVi: "Gặp Gỡ Bạn Bè",
    contentKh: `សួស្តី! តើអ្នកសុខសប្បាយទេ?
ខ្ញុំសុខសប្បាយ អរគុណ។ តើអ្នកវិញ?
ខ្ញុំក៏សុខសប្បាយដែរ។ យូរណាស់ហើយ មិនបានជួបអ្នក។
បាទ ខ្ញុំរវល់ណាស់ ព្រោះធ្វើការច្រើន។
ថ្ងៃនេះ មានពេលទំនេរ ហើយក៏នឹករលឹក ចង់ជួបអ្នក។
តើអ្នកទៅផឹកកាហ្វេជាមួយខ្ញុំ ថ្ងៃស្អែកបានទេ?
បាទ ខ្ញុំចង់ទៅ! យើងជួបគ្នា នៅហាងកាហ្វេ ម៉ោងប្រាំ។`,
    meaningVi: `Xin chào! Bạn có khỏe không?
Tôi khỏe, cảm ơn. Còn bạn thì sao?
Tôi cũng khỏe. Đã lâu lắm rồi mình không gặp nhau.
Vâng, tôi bận lắm vì làm việc nhiều.
Hôm nay có thời gian rảnh nên cũng nhớ, muốn gặp bạn.
Bạn có đi uống cà phê với tôi ngày mai không?
Vâng, tôi muốn đi! Chúng ta gặp nhau ở quán cà phê lúc 5 giờ.`,
    wordMeanings: {
      "សួស្តី": { vi: "Xin chào", phonetic: "suo-sdei" },
      "អ្នក": { vi: "Bạn / Anh / Chị", phonetic: "neak" },
      "សុខសប្បាយ": { vi: "Khỏe mạnh", phonetic: "sok-sabay" },
      "ខ្ញុំ": { vi: "Tôi", phonetic: "knhom" },
      "អរគុណ": { vi: "Cảm ơn", phonetic: "or-kun" },
      "យូរ": { vi: "Lâu", phonetic: "yur" },
      "ជួប": { vi: "Gặp", phonetic: "chuob" },
      "រវល់": { vi: "Bận rộn", phonetic: "ro-vol" },
      "ធ្វើការ": { vi: "Làm việc", phonetic: "tveu-kar" },
      "ទំនេរ": { vi: "Rảnh rang", phonetic: "tom-ner" },
      "ផឹក": { vi: "Uống", phonetic: "phoek" },
      "កាហ្វេ": { vi: "Cà phê", phonetic: "ka-fe" },
      "ថ្ងៃស្អែក": { vi: "Ngày mai", phonetic: "tngai-saek" },
    },
    createdAt: "2026-01-01T00:00:00Z",
  },
  {
    id: "sample-2",
    titleKh: "ព្រឹកព្រហាម",
    titleVi: "Buổi Sáng Gia Đình",
    contentKh: `ព្រឹកព្រហាម ម្តាយ ក្រោកឡើងជាមុន ហើយចំអិនអាហារ។
ក្លិនបាយ ដូចជាប្រាប់ ឱ្យក្រោក ពីដំណេក។
ឪពុក ត្រៀមខ្លួន ទៅធ្វើការ ហើយពាក់សម្លៀកបំពាក់ ស្អាត។
កូន ពីរ នាក់ ក្រោកឡើង ហើយ ដើរ ទៅ បន្ទប់ ទឹក ។
គ្រួសារ ទាំងមូល អង្គុយ ញ៉ាំ អាហារ ព្រឹក ជាមួយ គ្នា ។`,
    meaningVi: `Buổi sáng sớm, mẹ dậy trước và nấu cơm.
Mùi cơm như báo hiệu mọi người thức dậy.
Bố chuẩn bị đi làm và mặc quần áo gọn gàng.
Hai đứa con thức dậy rồi đi vào phòng tắm.
Cả gia đình ngồi ăn bữa sáng cùng nhau.`,
    wordMeanings: {
      "ព្រឹកព្រហាម": { vi: "Sáng sớm", phonetic: "proek-pro-ham" },
      "ម្តាយ": { vi: "Mẹ", phonetic: "m-day" },
      "ក្រោក": { vi: "Thức dậy", phonetic: "kraok" },
      "ចំអិន": { vi: "Nấu nướng", phonetic: "chom-aen" },
      "អាហារ": { vi: "Thức ăn / Bữa ăn", phonetic: "a-har" },
      "ឪពុក": { vi: "Bố / Cha", phonetic: "ow-puk" },
      "ធ្វើការ": { vi: "Đi làm", phonetic: "tveu-kar" },
      "គ្រួសារ": { vi: "Gia đình", phonetic: "krou-sar" },
      "ញ៉ាំ": { vi: "Ăn", phonetic: "nyam" },
    },
    createdAt: "2026-01-02T00:00:00Z",
  },
  {
    id: "sample-3",
    titleKh: "ទៅផ្សារ",
    titleVi: "Đi Chợ Buổi Sáng",
    contentKh: `ព្រឹក ម្លេះ ម្តាយ ហៅ ខ្ញុំ ទៅ ផ្សារ ជាមួយ ។
ផ្សារ នៅ ជិត ផ្ទះ ខ្ញុំ ដើរ ប្រហែល ដប់ នាទី ។
បន្លែ ស្រស់ ៗ ជួរ ដែរ និង ត្រី ផ្សេង ៗ ។
ម្តាយ ចូលចិត្ត ទិញ ត្រី ព្រោះ ធ្វើ ម្ហូប ឆ្ងាញ់ ។
យើង វិល ត្រឡប់ ផ្ទះ ស្រួល ចិត្ត ។`,
    meaningVi: `Sáng sớm mẹ gọi tôi đi chợ cùng.
Chợ ở gần nhà, đi bộ khoảng mười phút.
Rau tươi xếp hàng cùng với các loại cá khác nhau.
Mẹ thích mua cá vì nấu món ăn rất ngon.
Chúng tôi trở về nhà với tâm trạng vui vẻ.`,
    wordMeanings: {
      "ផ្សារ": { vi: "Chợ", phonetic: "psar" },
      "ជិត": { vi: "Gần", phonetic: "chet" },
      "ផ្ទះ": { vi: "Nhà", phonetic: "pteah" },
      "ដើរ": { vi: "Đi bộ", phonetic: "daer" },
      "ដប់": { vi: "Mười", phonetic: "dop" },
      "ស្រស់": { vi: "Tươi", phonetic: "sros" },
      "ត្រី": { vi: "Cá", phonetic: "trey" },
      "ចូលចិត្ត": { vi: "Thích", phonetic: "joul-jit" },
      "ម្ហូប": { vi: "Món ăn", phonetic: "mhoup" },
      "ស្រួល": { vi: "Thoải mái", phonetic: "sruol" },
    },
    createdAt: "2026-01-03T00:00:00Z",
  },
];

const STORY_COVERS = ["#0F6B58", "#132B52", "#C03263", "#0E5A75"];

export default function StoriesPage() {
  const [stories, setStories] = useState<Story[]>(SAMPLE_STORIES);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    async function fetchStories() {
      try {
        const { db, isFirebaseConfigured } = await import("@/lib/firebase");
        if (!isFirebaseConfigured || !db) {
          setLoading(false);
          return;
        }
        const { collection, getDocs, query, orderBy } = await import("firebase/firestore");
        const q = query(collection(db, "stories"), orderBy("createdAt", "desc"));
        const snap = await getDocs(q);
        const data = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Story));
        if (data.length > 0) setStories(data);
      } catch {
        // keep SAMPLE_STORIES
      } finally {
        setLoading(false);
      }
    }
    fetchStories();
  }, []);

  const filteredStories = stories.filter(
    (s) =>
      s.titleKh.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.titleVi.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <AppShell pageTitle="Truyện song ngữ">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        <div className="card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="badge badge-green mb-2">ĐỌC HIỂU SONG NGỮ</span>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              Thư viện <span className="marker-highlight">Truyện Khmer</span>
            </h1>
            <p className="text-xs sm:text-sm font-medium mt-1" style={{ color: "var(--text-muted)" }}>
              Luyện đọc ngữ cảnh thực tế — chạm vào từng từ nổi bật để tra nghĩa & nghe phát âm
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search
              className="absolute left-3.5 top-1/2 -translate-y-1/2"
              size={17}
              style={{ color: "var(--text-muted)" }}
            />
            <input
              type="search"
              placeholder="Tìm tên truyện..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-[var(--radius-base)] border-2 border-[var(--border)] bg-[var(--bg)] font-semibold text-sm outline-none focus:bg-[var(--card)]"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <Loader2 className="animate-spin" size={32} style={{ color: "var(--jade)" }} />
            <p className="text-sm font-bold" style={{ color: "var(--text-muted)" }}>
              Đang tải thư viện truyện...
            </p>
          </div>
        ) : filteredStories.length === 0 ? (
          <div className="card p-10 text-center space-y-2">
            <div className="text-5xl">📖</div>
            <h2 className="text-lg font-black">Không tìm thấy truyện</h2>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredStories.map((story, idx) => {
              const cover = STORY_COVERS[idx % STORY_COVERS.length];
              const vocabCount = Object.keys(story.wordMeanings || {}).length;

              return (
                <Link
                  key={story.id}
                  to={`/stories/${story.id}`}
                  className="card-interactive overflow-hidden flex flex-col group"
                >
                  <div
                    className="speckle-cover p-5 min-h-[128px] flex flex-col justify-between"
                    style={{ backgroundColor: cover, color: "#F3F8F6" }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 rounded-[4px] bg-black/25 text-[11px] font-extrabold">
                        TRUYỆN #{idx + 1}
                      </span>
                      <span className="px-2 py-0.5 rounded-[4px] bg-[#F5C842] text-[#0F1F38] text-[11px] font-black">
                        {vocabCount} từ vựng
                      </span>
                    </div>
                    <h2 className="khmer-text text-2xl font-bold mt-3 leading-snug text-[#F5C842]">
                      {story.titleKh}
                    </h2>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between gap-3 border-t-2 border-[var(--border)]">
                    <div>
                      <h3 className="font-black text-base group-hover:underline">
                        {story.titleVi}
                      </h3>
                      <p className="text-xs font-medium mt-1 line-clamp-2" style={{ color: "var(--text-muted)" }}>
                        {story.meaningVi}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2.5 border-t border-[var(--border-soft)] text-xs font-bold">
                      <span className="inline-flex items-center gap-1" style={{ color: "var(--text-muted)" }}>
                        <Clock size={13} />
                        {story.createdAt ? new Date(story.createdAt).toLocaleDateString("vi-VN") : "Mới"}
                      </span>
                      <span className="inline-flex items-center gap-1 font-extrabold" style={{ color: "var(--jade)" }}>
                        <BookOpen size={13} /> Đọc ngay <ChevronRight size={14} />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
