import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { AppShell } from "@/components/Navigation";
import { Story } from "@/lib/data";
import { SAMPLE_STORIES } from "@/app/stories/page";
import { InteractiveText } from "@/components/InteractiveText";
import { ArrowLeft, Book, Languages, Loader2, Info, Volume2 } from "lucide-react";
import { cn, playTTS } from "@/lib/utils";

export default function StoryDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [story, setStory] = useState<Story | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"reading" | "meaning">("reading");

  useEffect(() => {
    async function fetchStory() {
      if (!id) return;
      const localSample = SAMPLE_STORIES.find((s) => s.id === id);
      if (localSample) {
        setStory(localSample);
        setLoading(false);
        return;
      }

      try {
        const { db, isFirebaseConfigured } = await import("@/lib/firebase");
        if (!isFirebaseConfigured || !db) {
          setLoading(false);
          return;
        }
        const { doc, getDoc } = await import("firebase/firestore");
        const docRef = doc(db, "stories", id);
        const snap = await getDoc(docRef);
        if (snap.exists()) setStory({ id: snap.id, ...snap.data() } as Story);
      } catch (err) {
        console.error("Error fetching story:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchStory();
  }, [id]);

  if (loading) {
    return (
      <AppShell pageTitle="Đọc truyện">
        <div className="flex items-center justify-center py-24">
          <Loader2 className="animate-spin" size={36} style={{ color: "var(--jade)" }} />
        </div>
      </AppShell>
    );
  }

  if (!story) {
    return (
      <AppShell pageTitle="Đọc truyện">
        <div className="max-w-md mx-auto px-4 py-16 text-center">
          <div className="card p-8 space-y-4">
            <h2 className="text-xl font-black">Không tìm thấy truyện</h2>
            <Link to="/stories" className="btn-primary w-full">
              <ArrowLeft size={16} /> Quay lại thư viện
            </Link>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell pageTitle={story.titleVi}>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        <Link
          to="/stories"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-base)] border-2 border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-sm)] text-xs sm:text-sm font-extrabold"
        >
          <ArrowLeft size={15} /> Thư viện truyện
        </Link>

        <header className="card p-5 sm:p-7 text-center">
          <span className="badge badge-green mb-2">TRUYỆN SONG NGỮ</span>
          <h1 className="khmer-text text-3xl sm:text-4xl font-bold mt-1">{story.titleKh}</h1>
          <h2 className="text-lg sm:text-xl font-black mt-1">
            <span className="marker-highlight">{story.titleVi}</span>
          </h2>
        </header>

        <div className="grid grid-cols-2 gap-2.5 max-w-md mx-auto">
          <button
            onClick={() => setTab("reading")}
            className={cn(
              "py-2.5 px-4 rounded-[var(--radius-base)] border-2 border-[var(--border)] font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all",
              tab === "reading"
                ? "bg-[var(--jade)] text-white dark:bg-[var(--jade-bright)] dark:text-[#09171E]"
                : "bg-[var(--card)] shadow-[var(--shadow-sm)]"
            )}
          >
            <Book size={16} /> Bản tiếng Khmer
          </button>
          <button
            onClick={() => setTab("meaning")}
            className={cn(
              "py-2.5 px-4 rounded-[var(--radius-base)] border-2 border-[var(--border)] font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all",
              tab === "meaning"
                ? "bg-[var(--jade)] text-white dark:bg-[var(--jade-bright)] dark:text-[#09171E]"
                : "bg-[var(--card)] shadow-[var(--shadow-sm)]"
            )}
          >
            <Languages size={16} /> Bản dịch tiếng Việt
          </button>
        </div>

        <div className="card p-5 sm:p-8">
          {tab === "reading" ? (
            <div>
              <div
                className="flex items-start sm:items-center gap-2.5 mb-5 p-3 rounded-[var(--radius-base)] border-2 border-[var(--border)] text-xs sm:text-sm font-bold"
                style={{ background: "var(--jade-soft)" }}
              >
                <Info size={17} className="flex-shrink-0 mt-0.5 sm:mt-0" />
                <span>Mẹo: Chạm vào các từ gạch chân xanh ngọc để xem nghĩa & nghe phát âm ngay.</span>
              </div>
              <InteractiveText contentKh={story.contentKh} wordMeanings={story.wordMeanings} />
            </div>
          ) : (
            <div className="space-y-3 text-base sm:text-lg leading-relaxed font-medium">
              {story.meaningVi.split("\n").map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          )}
        </div>

        <section className="space-y-4">
          <h3 className="text-lg sm:text-xl font-black">
            Từ vựng trong bài ({Object.keys(story.wordMeanings).length})
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {Object.entries(story.wordMeanings).map(([word, info]) => (
              <div
                key={word}
                onClick={() => playTTS(word)}
                className="card-interactive p-3.5 flex items-center justify-between gap-3 cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="khmer-text text-xl font-bold">{word}</p>
                  <p className="text-xs font-bold" style={{ color: "var(--text-muted)" }}>
                    /{info.phonetic}/
                  </p>
                </div>
                <div className="flex items-center gap-2.5 flex-shrink-0">
                  <span className="text-sm font-extrabold text-right" style={{ color: "var(--jade)" }}>
                    {info.vi}
                  </span>
                  <span className="w-9 h-9 rounded-[var(--radius-base)] border-2 border-[var(--border)] bg-[var(--jade-soft)] flex items-center justify-center">
                    <Volume2 size={15} />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
