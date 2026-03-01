import { format, parseISO, isSameDay } from 'date-fns';
import { pisteClient } from './piste-client';
import type {
  JODocument,
  JOEdition,
  JOSection,
  SearchFilters,
  PaginatedResponse,
} from '@jo/shared';

/**
 * Réponse de l'API PISTE pour lastNJo
 */
interface PisteLastNJoResponse {
  executionTime: number;
  containers: PisteJoContainer[];
}

interface PisteJoContainer {
  id: string;
  titre: string;
  num: string;
  datePubli: number; // timestamp en millisecondes
  idEli: string;
  structure: {
    tms: PisteTm[];
  };
}

interface PisteTm {
  titre: string;
  niv: number;
  ordre: number;
  tms: PisteTm[];
  liensTxt: PisteLienTxt[];
}

interface PisteLienTxt {
  id: string;
  titre: string;
  ministere: string;
  nature: string;
  numSequence: number;
  ordre: number;
  etat: string | null;
}

/**
 * Réponse de l'API PISTE pour jorfCont
 */
interface PisteJorfContResponse {
  executionTime: number;
  id: string;
  titre: string;
  structure: {
    tms: PisteTm[];
  };
}

/**
 * Réponse de l'API PISTE pour un texte JORF (via textCid)
 */
interface PisteJorfTextResponse {
  executionTime: number;
  dereferenced: boolean;
  id: string;
  cid: string;
  title: string;
  nor?: string;
  nature?: string;
  jorfText?: string;
  visa?: string;
  signers?: string;
  dateTexte?: number;
  dateParution?: number;
  numParution?: string;
  articles?: {
    id: string;
    cid: string;
    num?: string;
    content?: string;
    etat?: string;
  }[];
}

/**
 * Service pour récupérer le Journal Officiel via l'API PISTE
 *
 * Flux selon la documentation :
 * 1. /consult/lastNJo avec { nbElement: N } pour récupérer les JORFCONT
 * 2. /consult/jorfCont pour récupérer les JORFTEXT d'un container
 * 3. /consult/jorf pour récupérer le détail d'un texte
 */
export class JOService {
  /**
   * Récupère l'édition du jour (ou la plus récente)
   */
  async getTodayEdition(): Promise<JOEdition> {
    const today = format(new Date(), 'yyyy-MM-dd');
    return this.getEditionByDate(today);
  }

  /**
   * Récupère l'édition d'une date spécifique
   */
  async getEditionByDate(date: string): Promise<JOEdition> {
    try {
      // Récupérer les 30 derniers JO pour avoir assez de marge
      const response = await pisteClient.post<PisteLastNJoResponse>('/consult/lastNJo', {
        nbElement: 30,
      });

      if (!response.containers || response.containers.length === 0) {
        return { date, documents: [], totalDocuments: 0 };
      }

      // Chercher le JO correspondant à la date demandée
      const targetDate = parseISO(date);
      const joContainer = response.containers.find((container) => {
        const joDate = new Date(container.datePubli);
        return isSameDay(joDate, targetDate);
      });

      if (!joContainer) {
        // Si pas de JO pour cette date, retourner vide
        return { date, documents: [], totalDocuments: 0 };
      }

      // Parser les textes du JO
      const documents = this.parseJoContainer(joContainer, date);

      return {
        date,
        number: joContainer.num,
        documents,
        totalDocuments: documents.length,
      };
    } catch (error: any) {
      console.error(`Error fetching JO for date ${date}:`, error.message);
      return { date, documents: [], totalDocuments: 0 };
    }
  }

  /**
   * Récupère les N derniers JO
   */
  async getLastEditions(count: number = 10): Promise<JOEdition[]> {
    try {
      const response = await pisteClient.post<PisteLastNJoResponse>('/consult/lastNJo', {
        nbElement: count,
      });

      if (!response.containers) {
        return [];
      }

      return response.containers.map((container) => {
        const date = format(new Date(container.datePubli), 'yyyy-MM-dd');
        const documents = this.parseJoContainer(container, date);
        return {
          date,
          number: container.num,
          documents,
          totalDocuments: documents.length,
        };
      });
    } catch (error: any) {
      console.error('Error fetching last editions:', error.message);
      return [];
    }
  }

  /**
   * Parse un container JO pour extraire les documents
   */
  private parseJoContainer(container: PisteJoContainer, date: string): JODocument[] {
    const documents: JODocument[] = [];

    const processTm = (tm: PisteTm, parentSection?: JOSection) => {
      // Déterminer la section basée sur le titre
      const section = this.detectSectionFromTitle(tm.titre) || parentSection;

      // Extraire les textes
      if (tm.liensTxt) {
        for (const lien of tm.liensTxt) {
          documents.push({
            id: lien.id,
            title: lien.titre,
            section: section || this.detectSectionFromNature(lien.nature) || 'autres',
            publishedAt: date,
            sourceUrl: `https://www.legifrance.gouv.fr/jorf/id/${lien.id}`,
            status: 'active',
            ministry: lien.ministere || undefined,
          });
        }
      }

      // Parcourir les sous-niveaux
      if (tm.tms) {
        for (const subTm of tm.tms) {
          processTm(subTm, section);
        }
      }
    };

    // Parcourir la structure
    if (container.structure?.tms) {
      for (const tm of container.structure.tms) {
        processTm(tm);
      }
    }

    return documents;
  }

  /**
   * Détecte la section à partir du titre
   */
  private detectSectionFromTitle(title: string): JOSection | undefined {
    if (!title) return undefined;
    const titleLower = title.toLowerCase();

    if (titleLower.includes('loi')) return 'lois';
    if (titleLower.includes('décret')) return 'decrets';
    if (titleLower.includes('arrêté')) return 'arretes';
    if (titleLower.includes('avis')) return 'avis';
    if (titleLower.includes('annonce')) return 'annonces';

    return undefined;
  }

  /**
   * Détecte la section à partir de la nature du texte
   */
  private detectSectionFromNature(nature?: string): JOSection | undefined {
    if (!nature) return undefined;
    const natureLower = nature.toLowerCase();

    if (natureLower.includes('loi')) return 'lois';
    if (natureLower === 'decret' || natureLower.includes('décret')) return 'decrets';
    if (natureLower === 'arrete' || natureLower.includes('arrêté')) return 'arretes';
    if (natureLower.includes('avis')) return 'avis';
    if (natureLower.includes('annonce')) return 'annonces';

    return 'autres';
  }

  /**
   * Récupère un document par son ID (JORFTEXT)
   * Utilise textCid au lieu de textId car c'est le format qui fonctionne
   */
  async getDocumentById(id: string): Promise<JODocument | null> {
    try {
      const response = await pisteClient.post<PisteJorfTextResponse>('/consult/jorf', {
        textCid: id,
      });

      if (!response.cid) {
        return null;
      }

      // Construire le contenu complet
      let content = '';

      // Ajouter les visas (préambule)
      if (response.visa) {
        content += this.stripHtml(response.visa) + '\n\n';
      }

      // Ajouter les articles
      if (response.articles && response.articles.length > 0) {
        const articlesContent = response.articles
          .map((article) => {
            const num = article.num ? `Article ${article.num}\n` : '';
            return `${num}${this.stripHtml(article.content || '')}`;
          })
          .join('\n\n');
        content += articlesContent;
      }

      // Ajouter les signataires
      if (response.signers) {
        content += '\n\n' + this.stripHtml(response.signers);
      }

      // Déterminer la date de publication
      const publishedAt = response.dateParution
        ? format(new Date(response.dateParution), 'yyyy-MM-dd')
        : '';

      return {
        id: response.cid,
        title: response.title,
        section: this.detectSectionFromNature(response.nature) || 'autres',
        publishedAt,
        nor: response.nor,
        sourceUrl: `https://www.legifrance.gouv.fr/jorf/id/${response.cid}`,
        status: 'active',
        content: content.trim() || undefined,
      };
    } catch (error: any) {
      console.error(`Error fetching document ${id}:`, error.message);
      return null;
    }
  }

  /**
   * Supprime les balises HTML d'une chaîne
   */
  private stripHtml(html: string): string {
    return html
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/p>/gi, '\n')
      .replace(/<[^>]+>/g, '')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  /**
   * Recherche dans le Journal Officiel
   */
  async search(
    filters: SearchFilters,
    page: number = 1,
    pageSize: number = 20
  ): Promise<PaginatedResponse<JODocument>> {
    // Pour l'instant, on utilise lastNJo et on filtre côté serveur
    // TODO: Implémenter la recherche via l'endpoint /search quand disponible
    try {
      const editions = await this.getLastEditions(100);

      let allDocuments: JODocument[] = [];
      for (const edition of editions) {
        allDocuments = allDocuments.concat(edition.documents);
      }

      // Filtrer par query si présent
      if (filters.query) {
        const queryLower = filters.query.toLowerCase();
        allDocuments = allDocuments.filter(
          (doc) =>
            doc.title.toLowerCase().includes(queryLower) ||
            doc.ministry?.toLowerCase().includes(queryLower)
        );
      }

      // Filtrer par section si présent
      if (filters.section) {
        allDocuments = allDocuments.filter((doc) => doc.section === filters.section);
      }

      // Pagination
      const totalItems = allDocuments.length;
      const start = (page - 1) * pageSize;
      const paginatedDocs = allDocuments.slice(start, start + pageSize);

      return {
        data: paginatedDocs,
        pagination: {
          page,
          pageSize,
          totalItems,
          totalPages: Math.ceil(totalItems / pageSize),
        },
      };
    } catch (error: any) {
      console.error('Search error:', error.message);
      return {
        data: [],
        pagination: { page, pageSize, totalItems: 0, totalPages: 0 },
      };
    }
  }
}
