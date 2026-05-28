/*
 * Copyright 2026 Swiss Post Ltd
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
/**
 * Defines the internal config values for the Argon2id algorithm.
 */
interface Argon2Config {
	/**
	 * The <b>tag length parameter</b>, defines the length of the tag produced by argon2id.
	 */
	tagLength: number
	/**
	 * The <b>salt parameter</b>, defines the salt used by argon2id.
	 */
	salt: Uint8Array
	/**
	 * The <b>memory usage parameter</b>, defines the memory usage for argon2id. Usage is 2^m KiB.
	 */
	memory: number
	/**
	 * The <b>parallelism parameter</b>, defines the number of lanes used by Argon2.
	 */
	parallelism: number
	/**
	 * The <b>iteration count</b> parameter, influences the running time of Argon2
	 */
	iterations: number
}
