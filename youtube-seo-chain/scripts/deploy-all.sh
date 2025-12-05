#!/bin/bash
# Deploy all agents to Replit

echo "Deploying YouTube SEO Chain agents..."

agents=(
  "yt-keyword-brainstormer"
  "yt-keyword-analyzer"
  "yt-title-generator"
  "yt-description-writer"
  "yt-tag-generator"
  "yt-hashtag-creator"
  "yt-script-optimizer"
  "yt-metadata-validator"
  "yt-refinement-agent"
  "yt-orchestrator"
)

for agent in "${agents[@]}"; do
  echo "Deploying $agent..."
  # Add Replit CLI commands here
done

echo "Deployment complete!"
