import { storeForPath } from './stores.js';
import { createSurveyController, tokenFromFragment } from './controller.js';
import { createSurveyView } from './view.js';

const store = storeForPath(window.location.pathname);
if (store) {
  let controller;
  const view = createSurveyView(document, {
    onRetry: () => controller.load(),
    onSubmit: answers => controller.submit(answers)
  });
  function start() {
    controller?.dispose();
    view.reset(store);
    controller = createSurveyController({
      expectedStore: store,
      inviteToken: tokenFromFragment(window.location.hash),
      onState: state => {
        // After a successful server ACK: 4-5 star answers (review_url set) go straight to
        // the store's Trustpilot write-a-review page; 1-3 star answers (review_url null) go to thankyou.html.
        if (state.phase === 'submitted' && state.newly_submitted) {
          if (state.review_url) {
            window.location.assign(state.review_url);
            return;
          }
          if (!window.location.pathname.endsWith('/thankyou.html')) {
            window.location.assign('thankyou.html' + window.location.hash);
            return;
          }
        }
        view.render(state);
      }
    });
    controller.load();
  }
  window.addEventListener('hashchange', start);
  start();
}
