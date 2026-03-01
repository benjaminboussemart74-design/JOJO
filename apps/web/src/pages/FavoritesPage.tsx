import { Star } from 'lucide-react';
import { useFavorites } from '../hooks/useFavorites';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export function FavoritesPage() {
  const { favorites, removeFavorite } = useFavorites();

  if (favorites.length === 0) {
    return (
      <div className="text-center py-12">
        <Star className="w-12 h-12 mx-auto text-gray-300 mb-4" />
        <h2 className="text-xl font-semibold text-gray-700 mb-2">
          Aucun favori
        </h2>
        <p className="text-gray-500">
          Ajoutez des documents à vos favoris en cliquant sur l'étoile
        </p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        Mes favoris ({favorites.length})
      </h2>

      <div className="space-y-3">
        {favorites.map((favorite) => (
          <div
            key={favorite.documentId}
            className="bg-white rounded-lg border shadow-sm p-4"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="font-medium text-gray-900">
                  Document ID: {favorite.documentId}
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  Ajouté le{' '}
                  {format(new Date(favorite.addedAt), 'd MMMM yyyy', {
                    locale: fr,
                  })}
                </p>
                {favorite.note && (
                  <p className="text-sm text-gray-600 mt-2 italic">
                    "{favorite.note}"
                  </p>
                )}
                {favorite.tags && favorite.tags.length > 0 && (
                  <div className="flex gap-1 mt-2">
                    {favorite.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <button
                onClick={() => removeFavorite(favorite.documentId)}
                className="p-2 text-yellow-500 hover:bg-yellow-50 rounded-full transition-colors"
                aria-label="Retirer des favoris"
              >
                <Star className="w-5 h-5 fill-current" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
