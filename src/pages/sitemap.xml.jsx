import { createClient } from '@/utils/supabase/client'
const EXTERNAL_DATA_URL = 'https://mangabook.me/manga';

async function generateSiteMap(mangaList) {

  const mangaListAndImages = await Promise.all(mangaList.map(async (manga) => {
      const baner_url = await fetch(`https://cloud-api.yandex.net/v1/disk/resources?path=%2FManga%2F${manga.lat_name}%2Fbaner.jpg`, {
                        headers: {
                          'Accept': 'application/json',
                          'Authorization': 'OAuth y0_AgAAAAB10S6gAADLWwAAAAEEIWEhAABsbovooS5LFKO4tvJ3F9303Bp_8A'
                        }}).then(data=>data.json()).then(data=>data.sizes?.[0])
      return ({
          ...manga, 
          baner_url: baner_url
      })
  }))

  return `<?xml version="1.0" encoding="UTF-8"?>
   <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
            xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
     <!--We manually set the two URLs we know already-->
     <url>
      <loc>https://mangabook.me/</loc>
      <image:image>
        <image:loc>https://mangabook.me/mangabook-icon.png</image:loc>
      </image:image>
     </url>
     ${mangaListAndImages
       .map(({ lat_name, baner_url }) => {
         return `
       <url>
           <loc>${`${EXTERNAL_DATA_URL}/${lat_name}`}</loc>
            <image:image>
              <image:loc>${(baner_url?.url??"https://cdn11.bigcommerce.com/s-ucl2nc/images/stencil/1280x1280/c/placeholder-image__65448.original.jpg").replace(/&/g,"&amp;")}</image:loc>
            </image:image>
       </url>
     `;
       })
       .join('')}
   </urlset>
 `;
}

function SiteMap() {
  // getServerSideProps will do the heavy lifting
}

export async function getServerSideProps({ res }) {
  // We make an API call to gather the URLs for our site
  const supabase = createClient()
  const {data, error} = await supabase.from('MangaList').select('lat_name')

  // We generate the XML sitemap with the posts data
  const sitemap = await generateSiteMap(data);

  res.setHeader('Content-Type', 'text/xml');
  // we send the XML to the browser
  res.write(sitemap);
  res.end();

  return {
    props: {},
  };
}

export default SiteMap;