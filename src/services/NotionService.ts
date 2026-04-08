import { config, supabase, slack, notion } from '../config/clients';

export class NotionService {
  async queryDatabase(databaseId: string, filter?: any): Promise<any[]> {
    const response = await notion.databases.query({
      database_id: databaseId,
      filter,
    });
    return response.results as any[];
  }

  async createPage(parentPageId: string, properties: any) {
    const response = await notion.pages.create({
      parent: { page_id: parentPageId },
      properties,
    });
    return response.id;
  }

  async updatePage(pageId: string, properties: any) {
    const response = await notion.pages.update({
      page_id: pageId,
      properties,
    });
    return response.id;
  }

  async retrievePage(pageId: string) {
    return await notion.pages.retrieve({ page_id: pageId });
  }
}

export const notionService = new NotionService();
