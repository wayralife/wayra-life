import { Link } from "@/i18n/navigation";
import { getAdminContentBlock } from "@/lib/admin/content";
import { saveContentBlock } from "../actions";
import ContentBlockForm, {
  type ContentFieldConfig,
} from "@/components/admin/ContentBlockForm";

const FIELDS: ContentFieldConfig[] = [
  { name: "imageUrl", label: "Zdjęcie (opcjonalnie)", type: "image" },
  { name: "title", label: "Tytuł sekcji", type: "text" },
  { name: "body", label: "Treść (każdy akapit w nowej linii; linia zaczynająca się od ## to śródtytuł)", type: "textarea" },
];

export default async function AdminHomeTextilesStoryContentPage() {
  const initialData = await getAdminContentBlock("home_story_textiles");
  const boundSave = saveContentBlock.bind(
    null,
    "home_story_textiles",
    FIELDS.map((f) => ({ name: f.name, shared: f.type === "image" }))
  );

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <Link href="/admin" className="text-sm text-black/60 underline">
        ← Wróć do panelu
      </Link>

      <h1 className="mt-4 mb-2 text-3xl font-semibold">
        Strona główna — sekcja o tekstyliach
      </h1>
      <p className="mb-8 text-sm text-black/50">
        Zmiany widoczne będą od razu po zapisaniu na wayra-life.vercel.app.
      </p>

      <ContentBlockForm
        action={boundSave}
        fields={FIELDS}
        initialData={initialData}
      />
    </div>
  );
}
