// Shown for a recipe link that isn't Shared, was deleted or doesn't exist (Phase 1 switch-over,
// Dec 31 2026) — same wording and look as mycompanionapps.com/recipes/<name>. No recipe content
// or photo. Old Facebook posts can live for years, so visitors always get somewhere to go.
import UnavailableEvent from './UnavailableEvent'

export default function RecipeUnavailable({ recipeRef }) {
  return (
    <div className="min-h-screen bg-[#f5f0e8] flex items-center justify-center px-4 py-6">
      <UnavailableEvent recipeRef={recipeRef} />
      <div className="max-w-[420px] w-full text-center">
        <h1 className="text-2xl font-bold text-gray-900 leading-snug mb-2.5">This recipe is no longer available.</h1>
        <p className="text-base text-gray-600 leading-relaxed mb-6">Just imagine what you and Chef Jen could create together.</p>
        <div className="grid gap-3">
          <a href="https://mycompanionapps.com/" className="flex items-center justify-center min-h-[52px] px-5 py-3 rounded-2xl bg-orange-600 text-white text-[17px] font-bold">Explore Chef Jen’s Kitchen&nbsp;→</a>
          <a href="https://mycompanionapps.com/recipes" className="flex items-center justify-center min-h-[52px] px-5 py-3 rounded-2xl bg-white border-2 border-orange-600 text-orange-700 text-[17px] font-bold">Browse Featured Recipes&nbsp;→</a>
        </div>
      </div>
    </div>
  )
}
