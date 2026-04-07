import { supabase } from './supabase';

export type Company = {
  id: string;
  name: string;
  handle: string;
  description: string | null;
  industry: string | null;
  logo_url: string | null;
};

export type Article = {
  id: string;
  company_id: string;
  title: string;
  summary: string | null;
  url: string;
  source: string | null;
  image_url: string | null;
  published_at: string;
  companies?: Pick<Company, 'id' | 'name' | 'handle' | 'logo_url'>;
};

export async function getCurrentUserId() {
  const {
    data: { session }
  } = await supabase.auth.getSession();

  return session?.user.id ?? null;
}

export async function fetchFollowedCompanyIds(userId: string) {
  const { data, error } = await supabase
    .from('follows')
    .select('company_id')
    .eq('user_id', userId);

  if (error) throw error;

  return (data ?? []).map(row => row.company_id as string);
}

export async function fetchFeedArticles(companyIds: string[], limit = 40) {
  if (!companyIds.length) return [] as Article[];

  const { data, error } = await supabase
    .from('articles')
    .select(
      'id, company_id, title, summary, url, source, image_url, published_at, companies(id, name, handle, logo_url)'
    )
    .in('company_id', companyIds)
    .order('published_at', { ascending: false })
    .limit(limit);

  if (error) throw error;

  const rows = (data ?? []) as unknown as Array<
    Omit<Article, 'companies'> & {
      companies?: Pick<Company, 'id' | 'name' | 'handle' | 'logo_url'>[] | null;
    }
  >;

  return rows.map(row => ({
    ...row,
    companies: Array.isArray(row.companies) ? row.companies[0] : undefined
  }));
}

export async function searchCompanies(query: string) {
  const baseQuery = supabase
    .from('companies')
    .select('id, name, handle, description, industry, logo_url')
    .order('name', { ascending: true })
    .limit(30);

  if (!query.trim()) {
    const { data, error } = await baseQuery;
    if (error) throw error;
    return (data ?? []) as Company[];
  }

  const { data, error } = await baseQuery.or(
    `name.ilike.%${query}%,handle.ilike.%${query}%`
  );

  if (error) throw error;

  return (data ?? []) as Company[];
}

export async function fetchFollowingCompanies(userId: string) {
  const { data, error } = await supabase
    .from('follows')
    .select('company_id, companies(id, name, handle, description, industry, logo_url)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;

  const rows = (data ?? []) as unknown as Array<{
    companies: Company[] | Company | null;
  }>;

  return rows
    .map(row => (Array.isArray(row.companies) ? row.companies[0] : row.companies))
    .filter((company): company is Company => Boolean(company));
}

export async function fetchFollowingSet(userId: string) {
  const ids = await fetchFollowedCompanyIds(userId);
  return new Set(ids);
}

export async function followCompany(userId: string, companyId: string) {
  const { error } = await supabase
    .from('follows')
    .upsert({ user_id: userId, company_id: companyId }, { onConflict: 'user_id,company_id' });

  if (error) throw error;
}

export async function unfollowCompany(userId: string, companyId: string) {
  const { error } = await supabase
    .from('follows')
    .delete()
    .eq('user_id', userId)
    .eq('company_id', companyId);

  if (error) throw error;
}

export async function isFollowingCompany(userId: string, companyId: string) {
  const { data, error } = await supabase
    .from('follows')
    .select('user_id')
    .eq('user_id', userId)
    .eq('company_id', companyId)
    .limit(1);

  if (error) throw error;

  return Boolean(data?.length);
}

export async function fetchCompany(companyId: string) {
  const { data, error } = await supabase
    .from('companies')
    .select('id, name, handle, description, industry, logo_url')
    .eq('id', companyId)
    .single();

  if (error) throw error;

  return data as unknown as Company;
}

export async function fetchCompanyArticles(companyId: string, limit = 25) {
  const { data, error } = await supabase
    .from('articles')
    .select('id, company_id, title, summary, url, source, image_url, published_at')
    .eq('company_id', companyId)
    .order('published_at', { ascending: false })
    .limit(limit);

  if (error) throw error;

  return (data ?? []) as unknown as Article[];
}
