import type { Metadata } from "next";
import Image from "next/image";
import { PageHead } from "@/components/product-bits";
import { licenceUrl, photos } from "@/data/photos";

export const metadata: Metadata = {
  title: "Photo and icon credits",
  description: "Who took the sample photos on this site, their licences, and where the icons come from.",
};

export default function CreditsPage() {
  const list = Object.entries(photos);
  return (
    <main>
      <PageHead title="Photo and icon credits">
        <p>
          Until we photograph our own stock, the store shows sample photos from Wikimedia Commons. Each one shows the kind
          of item, not the exact model on sale. Photos under CC BY-SA can be reused under the same licence. Design
          style 3 shows some of these photos with the background removed; that edited version is shared under the same
          licence as the original.
        </p>
      </PageHead>
      <div className="frame grid gap-6">
        <section className="card grid gap-4" aria-labelledby="photos-h">
          <h2 id="photos-h" className="text-xl">Photos</h2>
          <div className="overflow-x-auto">
            <table className="data w-full">
              <caption className="sr-only">Sample photos, their authors and licences</caption>
              <thead>
                <tr>
                  <th scope="col" className="w-20"><span className="sr-only">Photo</span></th>
                  <th scope="col">Shows</th>
                  <th scope="col">Author</th>
                  <th scope="col">Licence</th>
                  <th scope="col">Source</th>
                </tr>
              </thead>
              <tbody>
                {list.map(([key, p]) => {
                  const url = licenceUrl[p.licence];
                  return (
                    <tr key={key}>
                      <td>
                        <div className="photo size-16">
                          <Image src={p.src} alt="" fill sizes="4rem" className="object-cover" />
                        </div>
                      </td>
                      <th scope="row">{p.subject}</th>
                      <td>{p.author}</td>
                      <td>{url ? <a className="link" href={url}>{p.licence}</a> : p.licence}</td>
                      <td><a className="link" href={p.source}>Wikimedia Commons</a></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="text-sm soft">
            Some photos were resized, cropped or brightened for the store. Brands visible in a photo belong to their owners
            and do not mean those brands are sold or endorsed here.
          </p>
        </section>
        <section className="card grid gap-3" aria-labelledby="icons-h">
          <h2 id="icons-h" className="text-xl">Icons</h2>
          <p className="text-md max-w-measure">
            Icons are from <a className="link" href="https://tabler.io/icons">Tabler Icons</a>, used under the{" "}
            <a className="link" href="https://github.com/tabler/tabler-icons/blob/main/LICENSE">MIT licence</a>.
          </p>
        </section>
      </div>
    </main>
  );
}
