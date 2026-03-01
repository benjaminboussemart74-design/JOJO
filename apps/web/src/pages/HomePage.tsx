import { useState } from 'react';
import { format, subDays, addDays } from 'date-fns';
import { fr } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { useEditionByDate } from '../hooks/useJO';
import { DocumentCard } from '../components/DocumentCard';

export function HomePage() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const dateStr = format(selectedDate, 'yyyy-MM-dd');
  const { edition, loading, error } = useEditionByDate(dateStr);

  const goToPreviousDay = () => setSelectedDate((d) => subDays(d, 1));
  const goToNextDay = () => setSelectedDate((d) => addDays(d, 1));
  const goToToday = () => setSelectedDate(new Date());

  const isToday = format(selectedDate, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd');

  return (
    <div>
      {/* Date navigation */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={goToPreviousDay}
          className="p-2 rounded-lg hover:bg-gray-200 transition-colors"
          aria-label="Jour précédent"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">
            {format(selectedDate, 'EEEE d MMMM yyyy', { locale: fr })}
          </h2>
          {!isToday && (
            <button
              onClick={goToToday}
              className="text-sm text-rf-blue hover:underline mt-1"
            >
              Revenir à aujourd'hui
            </button>
          )}
        </div>

        <button
          onClick={goToNextDay}
          disabled={isToday}
          className={`p-2 rounded-lg transition-colors ${
            isToday
              ? 'text-gray-300 cursor-not-allowed'
              : 'hover:bg-gray-200'
          }`}
          aria-label="Jour suivant"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-rf-blue" />
        </div>
      ) : error ? (
        <div className="text-center py-12">
          <p className="text-red-600">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 text-rf-blue hover:underline"
          >
            Réessayer
          </button>
        </div>
      ) : edition && edition.documents.length > 0 ? (
        <div>
          <p className="text-gray-600 mb-4">
            {edition.totalDocuments} document{edition.totalDocuments > 1 ? 's' : ''}
          </p>
          <div className="space-y-3">
            {edition.documents.map((doc) => (
              <DocumentCard key={doc.id} document={doc} />
            ))}
          </div>
        </div>
      ) : (
        <div className="text-center py-12 text-gray-500">
          <p>Aucun document publié ce jour</p>
        </div>
      )}
    </div>
  );
}
