import { config, supabase } from '../config/clients';

export class SupabaseService {
  async insert(tableName: string, data: any) {
    const { data: insertedData, error } = await supabase
      .from(tableName)
      .insert(data)
      .select()
      .single();

    if (error) throw error;
    return insertedData;
  }

  async select(tableName: string, query: object = {}) {
    const { data, error } = await supabase
      .from(tableName)
      .select('*')
      .match(query);

    if (error) throw error;
    return data;
  }

  async update(tableName: string, data: any, filter: object) {
    const { data: updatedData, error } = await supabase
      .from(tableName)
      .update(data)
      .match(filter)
      .select()
      .single();

    if (error) throw error;
    return updatedData;
  }

  async delete(tableName: string, filter: object) {
    const { error } = await supabase
      .from(tableName)
      .delete()
      .match(filter);

    if (error) throw error;
    return true;
  }
}

export const supabaseService = new SupabaseService();
