/**
 * Types partagés pour l'application Journal Officiel
 */

/** Section du Journal Officiel */
export type JOSection =
  | 'lois'
  | 'decrets'
  | 'arretes'
  | 'avis'
  | 'annonces'
  | 'autres';

/** Statut d'un document */
export type DocumentStatus = 'active' | 'abrogated' | 'modified';

/** Document du Journal Officiel */
export interface JODocument {
  /** Identifiant unique */
  id: string;
  /** Titre du document */
  title: string;
  /** Section (lois, décrets, arrêtés, etc.) */
  section: JOSection;
  /** Date de publication */
  publishedAt: string;
  /** Numéro NOR (Numéro d'Ordre du Registre) */
  nor?: string;
  /** Numéro ELI (European Legislation Identifier) */
  eli?: string;
  /** Résumé du document */
  summary?: string;
  /** Contenu texte complet */
  content?: string;
  /** URL source sur Légifrance */
  sourceUrl: string;
  /** Statut du document */
  status: DocumentStatus;
  /** Ministère émetteur */
  ministry?: string;
  /** Mots-clés */
  keywords?: string[];
}

/** Journal Officiel d'une journée */
export interface JOEdition {
  /** Date de l'édition (YYYY-MM-DD) */
  date: string;
  /** Numéro de l'édition */
  number?: string;
  /** Liste des documents */
  documents: JODocument[];
  /** Nombre total de documents */
  totalDocuments: number;
}

/** Favori sauvegardé par l'utilisateur */
export interface Favorite {
  /** ID du document */
  documentId: string;
  /** Date d'ajout aux favoris */
  addedAt: string;
  /** Note personnelle de l'utilisateur */
  note?: string;
  /** Tags personnalisés */
  tags?: string[];
}

/** Réponse API paginée */
export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
}

/** Filtres de recherche */
export interface SearchFilters {
  /** Recherche textuelle */
  query?: string;
  /** Filtrer par section */
  section?: JOSection;
  /** Date de début */
  dateFrom?: string;
  /** Date de fin */
  dateTo?: string;
  /** Ministère */
  ministry?: string;
}

/** Réponse API standard */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
}
