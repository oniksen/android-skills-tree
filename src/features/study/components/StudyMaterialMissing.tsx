export default function StudyMaterialMissing({
  moduleTitle,
  topics,
}: {
  moduleTitle: string;
  topics: { id: string; title: string }[];
}) {
  return (
    <div className="term-panel rounded-lg p-8">
      <div className="mb-3 font-mono text-sm font-semibold text-amber-500">[ MATERIAL ]</div>
      <h1 className="mb-2 text-lg font-semibold text-white">{moduleTitle}</h1>
      <p className="mb-4 text-sm text-slate-400">
        Материал готовится. А пока — темы модуля:
      </p>
      <ul className="list-disc space-y-1 pl-5 text-sm text-slate-300">
        {topics.map((topic) => (
          <li key={topic.id}>{topic.title}</li>
        ))}
      </ul>
    </div>
  );
}
