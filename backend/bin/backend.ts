#!/usr/bin/env node
import 'source-map-support/register';
import * as cdk from 'aws-cdk-lib';
import { SentimentAnalysisStack } from '../lib/backend-stack';

const app = new cdk.App();
new SentimentAnalysisStack(app, 'SentimentAnalysisStack120120252026', {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION,
  },
});
