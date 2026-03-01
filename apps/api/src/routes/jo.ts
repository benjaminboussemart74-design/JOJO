import { Router } from 'express';
import { JOService } from '../services/jo-service';
import type { SearchFilters } from '@jo/shared';

export const joRouter = Router();
const joService = new JOService();

/**
 * GET /api/jo/today
 * Récupère le Journal Officiel du jour
 */
joRouter.get('/today', async (_req, res) => {
  try {
    const edition = await joService.getTodayEdition();
    res.json({ success: true, data: edition });
  } catch (error) {
    console.error('Error fetching today edition:', error);
    res.status(500).json({
      success: false,
      error: { code: 'FETCH_ERROR', message: 'Impossible de récupérer le JO du jour' },
    });
  }
});

/**
 * GET /api/jo/date/:date
 * Récupère le Journal Officiel d'une date spécifique (format: YYYY-MM-DD)
 */
joRouter.get('/date/:date', async (req, res) => {
  try {
    const { date } = req.params;
    const edition = await joService.getEditionByDate(date);
    res.json({ success: true, data: edition });
  } catch (error) {
    console.error('Error fetching edition:', error);
    res.status(500).json({
      success: false,
      error: { code: 'FETCH_ERROR', message: 'Impossible de récupérer le JO' },
    });
  }
});

/**
 * GET /api/jo/document/:id
 * Récupère un document spécifique par son ID
 */
joRouter.get('/document/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const document = await joService.getDocumentById(id);
    if (!document) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Document non trouvé' },
      });
    }
    res.json({ success: true, data: document });
  } catch (error) {
    console.error('Error fetching document:', error);
    res.status(500).json({
      success: false,
      error: { code: 'FETCH_ERROR', message: 'Impossible de récupérer le document' },
    });
  }
});

/**
 * GET /api/jo/search
 * Recherche dans le Journal Officiel
 */
joRouter.get('/search', async (req, res) => {
  try {
    const filters: SearchFilters = {
      query: req.query.q as string,
      section: req.query.section as any,
      dateFrom: req.query.dateFrom as string,
      dateTo: req.query.dateTo as string,
      ministry: req.query.ministry as string,
    };
    const page = parseInt(req.query.page as string) || 1;
    const pageSize = parseInt(req.query.pageSize as string) || 20;

    const results = await joService.search(filters, page, pageSize);
    res.json({ success: true, ...results });
  } catch (error) {
    console.error('Error searching:', error);
    res.status(500).json({
      success: false,
      error: { code: 'SEARCH_ERROR', message: 'Erreur lors de la recherche' },
    });
  }
});

/**
 * GET /api/jo/sections
 * Liste les sections disponibles
 */
joRouter.get('/sections', (_req, res) => {
  res.json({
    success: true,
    data: [
      { id: 'lois', label: 'Lois' },
      { id: 'decrets', label: 'Décrets' },
      { id: 'arretes', label: 'Arrêtés' },
      { id: 'avis', label: 'Avis' },
      { id: 'annonces', label: 'Annonces' },
      { id: 'autres', label: 'Autres' },
    ],
  });
});
