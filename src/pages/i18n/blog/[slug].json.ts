// EN/RU article bodies, fetched only when the visitor switches the language
// (see loadBodies in lib/i18n.ts), so a post's HTML holds just its Polish text.
import { fetchAllPosts, renderPostBody, type BlogPost } from '../../../lib/blog';
export async function getStaticPaths() {
  return (await fetchAllPosts()).filter((p) => p.body_en || p.body_ru).map((post) => ({ params: { slug: post.slug }, props: { post } }));
}
export function GET({ props }: { props: { post: BlogPost } }) {
  const { post } = props;
  const one = (l: 'en' | 'ru') => (post[`body_${l}`] ? { [l]: renderPostBody(post[`body_${l}`], post.images, post.estimator_after_h2, l) } : {});
  return new Response(JSON.stringify({ ...one('en'), ...one('ru') }), { headers: { 'Content-Type': 'application/json' } });
}
