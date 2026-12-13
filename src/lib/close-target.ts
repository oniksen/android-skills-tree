export interface CloseTarget {
  href: string;
  label: string;
}

const MODULE_PAGE = /^\/tree\/([^/]+)\/([^/]+)\/module\/([^/]+)$/;
const MODULE_STUDY = /^\/tree\/([^/]+)\/([^/]+)\/module\/([^/]+)\/study$/;
const TOPIC_STUDY = /^\/tree\/([^/]+)\/([^/]+)\/topic\/([^/]+)\/study$/;

const QUIZ = /^\/quiz$/;

/**
 * Routes that show the app-level close control. The button lives in the app
 * header, to the right of the panel with the streak and crystals.
 */
export function closeTargetFor(pathname: string): CloseTarget | null {
  const path = (pathname || "/").split("?")[0].replace(/\/+$/, "") || "/";

  if (QUIZ.test(path)) {
    return { href: "/tree/junior", label: "Назад к дереву" };
  }

  const modulePage = MODULE_PAGE.exec(path);
  if (modulePage) {
    return { href: `/tree/${modulePage[1]}/${modulePage[2]}`, label: "Назад к дереву" };
  }

  const moduleStudy = MODULE_STUDY.exec(path);
  if (moduleStudy) {
    return {
      href: `/tree/${moduleStudy[1]}/${moduleStudy[2]}/module/${moduleStudy[3]}`,
      label: "Назад к модулю",
    };
  }

  const topicStudy = TOPIC_STUDY.exec(path);
  if (topicStudy) {
    return { href: `/tree/${topicStudy[1]}/${topicStudy[2]}`, label: "Назад к дереву" };
  }

  return null;
}
