export default function EmptyState({ title = 'Nothing here yet', text = 'When you add your first record, it will appear here.' }) {
  return <div className="py-12 text-center"><div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-forest/5 text-forest">✦</div><p className="font-bold">{title}</p><p className="mt-1 text-sm text-base-content/50">{text}</p></div>;
}
