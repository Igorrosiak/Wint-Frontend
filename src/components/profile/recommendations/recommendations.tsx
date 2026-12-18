import { useMemo } from "react";
import { PropsProfileComponents } from "../../../types/propsProfileComponents";
import { Recommendation as RecommendationType } from "../../../types/recommendation";
import getRecommendationsByUserId from "../../../services/recommendation/getRecommendationsByUserId";
import { useFetch } from "../../../hooks";

const Recommendations = ({id}: PropsProfileComponents) => {
  const fetchRecommendations = useMemo(() => {
    return () => getRecommendationsByUserId(id);
  }, [id]);

  const {
    data: recommendations,
    loading,
    error,
  } = useFetch<RecommendationType[]>(fetchRecommendations, [fetchRecommendations]);

  /* const recommendations = [
    {
      image: recommendationImage,
      name: "Samantha Silva",
      description:
        "Excelente atendimento e trabalho desenvolvimento! Com certeza procurarei para meus futuros sites",
      relationship: "Cliente",
    },
    {
      image: recommendationImage,
      name: "Cláudia Ribeiro",
      description:
        "Excelente aluna dedicada a suas tarefas e objetivos",
      relationship: "Professor",
    },
    {
      image: recommendationImage,
      name: "Roberta Souza",
      description:
        "Ótima colega de trabalho! Profisional e divertida na medida certa",
      relationship: "CoWorker",
    },
  ]; */

  return (
    <section
      id="recommendations"
      className="min-h-[60vh] py-14 flex flex-col justify-center items-start bg-[#FBFBFB]"
    >
      <div className="w-[80%] mx-auto max-[300px]:w-[90%]">
          <h3 className="text-gray-400">- R E C O M M E N D A T I O N S</h3>
          <h1 className="my-4 text-5xl font-bold max-md:text-4xl">Testemunhos</h1>
          <div className="row-recommendations w-full mt-10 grid grid-cols-3 gap-10 max-w-xl:bg-green-600 max-xl:grid-cols-2 max-md:grid-cols-1">
            {loading && <h2>Carregando recomendacoes...</h2>}
            {error && <h2 className="text-red-500">{error.message}</h2>}
            {recommendations && recommendations.map((recommendation, index) => {
              return (
                <div
                  key={index}
                  className="recommendation-card flex flex-col items-center text-center"
                >
                  <img
                    src={"#imagem do usuario que recomendou"}
                    alt="Recommendation"
                    className="w-24 absolute cursor-pointer rounded-t-xl"
                  />
                  <div className="w-full h-full mt-16 bg-white shadow-xl rounded-xl p-5 flex flex-col justify-center items-start">
                    <h4 className="mt-6 font-semibold text-xl max-md:mx-auto">{"nome do usuario que recomendou"}</h4>
                    <p className="text-start text-gray-600 max-md:text-center max-md:mx-auto">"{recommendation.description}"</p>
                    <p className="mt-10 max-md:mx-auto">{recommendation.relationship}</p>
                  </div>
                </div>
              );
            })}
          </div>
      </div>
    </section>
  );
};

export default Recommendations;
