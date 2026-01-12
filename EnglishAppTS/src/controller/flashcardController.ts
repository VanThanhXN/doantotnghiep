import { Request, Response } from "express";
import { FlashcardService } from "../service/flashcardService";

const flashcardService = new FlashcardService();

export class FlashcardController {
  // CONTROLLER WITH FLASH CARD DECK
  static async createFlashcardDeck(
    req: Request,
    res: Response
  ) {
    const { name, description } = req.body;
    const userId = req.user.id;
    const deckData = {
      userId: userId,
      name: name,
      description: description,
    };
    const deck =
      await flashcardService.createDeck(deckData);
    res.status(201).json({
      success: true,
      data: deck,
      message: "Deck created successfully",
    });
  }

  static async getAllDeck(req: Request, res: Response) {
    const allDeck = await flashcardService.getAllDeck();
    res.status(200).json({
      success: true,
      data: allDeck,
      message: "Lay tat ca deck",
    });
  }

  static async getDeckById(req: Request, res: Response) {
    const deckId = req.params.id;
    const deckItem =
      await flashcardService.getDeckbyId(deckId);
    res.status(200).json({
      success: true,
      data: deckItem,
      message: "Get Deck by ID",
    });
  }
  static async updateDeck(req: Request, res: Response) {
    const deckId = req.params.id;
    const deckData = req.body;
    const deckItem = await flashcardService.updateDeck(
      deckData,
      deckId
    );
    res.status(200).json({
      success: true,
      data: deckItem,
      message: "Get Deck by ID",
    });
  }
  static async deleteDeck(req: Request, res: Response) {
    const deckId = req.params.id;
    await flashcardService.deleteDeck(deckId);
    res.status(204).json({
      message: "Da xoa thanh cong",
    });
  }

  // CONTROLLER WITH FLASH CARD

  static async createFlashCard(
    req: Request,
    res: Response
  ) {
    const deckId = req.params.id;
    const { front, back } = req.body;

    const flashcard = {
      deckId: deckId,
      front: front,
      back: back,
    };
    const flashcardData =
      await flashcardService.createflashcard(flashcard);
    res.status(201).json({
      success: true,
      data: flashcardData,
      message: "TAO THANH CONG",
    });
  }

  static async updateflashcard(
    req: Request,
    res: Response
  ) {
    const cardId = req.params.id;
    const cardData = req.body;
    if (!cardId) {
      throw new Error("KO co card Id nay");
    }
    const flashcard =
      await flashcardService.updateflashcard(
        cardId,
        cardData
      );
    res.status(201).json({
      success: true,
      data: flashcard,
      message: "UPDATE THANH CONG",
    });
  }

  static async deleteCard(req: Request, res: Response) {
    const cardId = req.params.id;
    await flashcardService.deleteCard(cardId);
    res.status(204).json({
      message: "Da xoa thanh cong",
    });
  }

  static async getAllFlashcard(
    req: Request,
    res: Response
  ) {
    const deckId = req.params.deckId;
    const allFlashcard =
      await flashcardService.getAllflashcard(deckId);
    res.status(200).json({
      data: allFlashcard,
      message: "Get thanh cong",
    });
  }

  // FLASHCARD STUDY HISTORY

  static formatTime(seconds: number) {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  }

  static async saveStudyHistory(
    req: Request,
    res: Response
  ) {
    try {
      const userId = req.user.id;
      const { deckId, cardsStudied, timeSpent } = req.body;

      if (
        !deckId ||
        cardsStudied === undefined ||
        timeSpent === undefined
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Missing required fields: deckId, cardsStudied, timeSpent",
        });
      }

      const history =
        await flashcardService.saveStudyHistory(
          userId,
          deckId,
          cardsStudied,
          timeSpent
        );

      res.status(201).json({
        success: true,
        data: history,
        message: "Study history saved successfully",
      });
    } catch (error: any) {
      console.error("Error saving study history:", error);
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  static async getStudyHistory(
    req: Request,
    res: Response
  ) {
    try {
      const userId = req.user.id;
      const history =
        await flashcardService.getStudyHistory(userId);

      const result = history.map((item) => {
        const d = new Date(item.createdAt);
        const dateStr = `${d.getDate().toString().padStart(2, "0")}/${(d.getMonth() + 1).toString().padStart(2, "0")}/${d.getFullYear()}, ${d.getHours().toString().padStart(2, "0")}:${d.getMinutes().toString().padStart(2, "0")}:${d.getSeconds().toString().padStart(2, "0")}`;

        return {
          id: item.id,
          deckId: item.deckId,
          deckName: item.deck?.name || "Unknown",
          cardsStudied: item.cardsStudied,
          timeSpent: FlashcardController.formatTime(
            item.timeSpent
          ),
          timeSpentSeconds: item.timeSpent,
          date: dateStr,
        };
      });

      res.json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      console.error("Error getting study history:", error);
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  static async deleteStudyHistory(
    req: Request,
    res: Response
  ) {
    try {
      const userId = req.user.id;
      const historyId = parseInt(req.params.id);

      if (isNaN(historyId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid history ID",
        });
      }

      const deleted =
        await flashcardService.deleteStudyHistory(
          historyId,
          userId
        );

      if (!deleted) {
        return res.status(404).json({
          success: false,
          message: "History not found or unauthorized",
        });
      }

      res.json({
        success: true,
        message: "History deleted successfully",
      });
    } catch (error: any) {
      console.error("Error deleting study history:", error);
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
}
