const express = require('express');
const router = express.Router();
const aiCtrl = require('../controllers/ai.controller');

// Blogging
router.post('/blog-title', aiCtrl.generateBlogTitle);
router.post('/blog-outline', aiCtrl.generateBlogOutline);
router.post('/blog-intro', aiCtrl.generateBlogIntro);
router.post('/blog-conclusion', aiCtrl.generateBlogConclusion);

// Website & SEO
router.post('/about-us', aiCtrl.generateAboutUs);
router.post('/seo', aiCtrl.generateSEO);
router.post('/headline', aiCtrl.generateHeadline);
router.post('/faq', aiCtrl.generateFAQ);

// E-commerce
router.post('/description', aiCtrl.generateProductDesc);
router.post('/short-description', aiCtrl.generateProductShortDesc);
router.post('/specs', aiCtrl.generateTechSpecs);
router.post('/product-name', aiCtrl.generateProductName);

// Social & Ads
router.post('/ad-copy', aiCtrl.generateAdCopy);
router.post('/social-caption', aiCtrl.generateSocialCaption);
router.post('/youtube-description', aiCtrl.generateYoutubeDescription);
router.post('/google-ads', aiCtrl.generateGoogleAds);

// Email
router.post('/email-subject', aiCtrl.generateEmailSubject);
router.post('/email-body', aiCtrl.generateEmailBody);

// Misc
router.post('/quora-answer', aiCtrl.generateQuoraAnswer);
router.post('/video-script', aiCtrl.generateVideoScript);
router.post('/press-release', aiCtrl.generatePressRelease);
router.post('/bio', aiCtrl.generateBio);
router.post('/tagline', aiCtrl.generateTagline);
router.post('/review-reply', aiCtrl.generateReviewReply);

module.exports = router;
