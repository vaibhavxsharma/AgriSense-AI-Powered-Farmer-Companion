-- CreateTable
CREATE TABLE "SensorDevice" (
    "id" SERIAL NOT NULL,
    "farm_id" INTEGER NOT NULL,
    "device_name" TEXT NOT NULL DEFAULT 'ESP32 Sensor Kit',
    "api_key_hash" TEXT NOT NULL,
    "sensor_types" TEXT[] DEFAULT ARRAY['dht11_temp', 'dht11_humidity', 'soil_moisture', 'soil_temp', 'npk_n', 'npk_p', 'npk_k']::TEXT[],
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "last_seen_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SensorDevice_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SensorReading" (
    "id" SERIAL NOT NULL,
    "device_id" INTEGER NOT NULL,
    "recorded_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "temperature" DOUBLE PRECISION,
    "humidity" DOUBLE PRECISION,
    "soil_moisture" DOUBLE PRECISION,
    "soil_temp" DOUBLE PRECISION,
    "nitrogen" DOUBLE PRECISION,
    "phosphorus" DOUBLE PRECISION,
    "potassium" DOUBLE PRECISION,

    CONSTRAINT "SensorReading_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SensorDevice_api_key_hash_key" ON "SensorDevice"("api_key_hash");

-- CreateIndex
CREATE INDEX "SensorDevice_farm_id_idx" ON "SensorDevice"("farm_id");

-- CreateIndex
CREATE INDEX "SensorDevice_api_key_hash_idx" ON "SensorDevice"("api_key_hash");

-- CreateIndex
CREATE INDEX "SensorReading_device_id_recorded_at_idx" ON "SensorReading"("device_id", "recorded_at");

-- AddForeignKey
ALTER TABLE "SensorDevice" ADD CONSTRAINT "SensorDevice_farm_id_fkey" FOREIGN KEY ("farm_id") REFERENCES "Farm"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SensorReading" ADD CONSTRAINT "SensorReading_device_id_fkey" FOREIGN KEY ("device_id") REFERENCES "SensorDevice"("id") ON DELETE CASCADE ON UPDATE CASCADE;
