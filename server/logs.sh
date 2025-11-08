#!/bin/bash
# Quick script to view microservices logs

cd "$(dirname "$0")"

case "$1" in
  follow|f|-f)
    echo "Following all microservices logs (Ctrl+C to exit)..."
    docker-compose logs -f -t
    ;;
  gateway|g)
    echo "Viewing gateway logs..."
    docker-compose logs -f -t gateway
    ;;
  engine|e)
    echo "Viewing engine logs..."
    docker-compose logs -f -t engine
    ;;
  redis|r)
    echo "Viewing Redis logs..."
    docker-compose logs -f -t redis
    ;;
  all|a|"")
    echo "Viewing all logs (last 100 lines)..."
    docker-compose logs --tail 100 -t
    ;;
  *)
    echo "Usage: $0 [follow|gateway|engine|redis|all]"
    echo ""
    echo "Commands:"
    echo "  follow, f    - Follow all logs in real-time"
    echo "  gateway, g   - Follow gateway logs"
    echo "  engine, e    - Follow engine logs"
    echo "  redis, r     - Follow Redis logs"
    echo "  all, a       - View all logs (default)"
    exit 1
    ;;
esac

