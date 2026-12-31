import { computed, defineComponent } from "vue";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faUser, faInfoCircle } from "@fortawesome/free-solid-svg-icons";
const PersonalDetailsSection = defineComponent({
  name: "PersonalDetailsSection",
  inheritAttrs: false,
  props: ["data", "onChange", "errors", "prefill"],
  setup(props) {
    const data = computed(() => props.data === undefined ? {} : props.data);
    const onChange = computed(() => props.onChange);
    const errors = computed(() => props.errors === undefined ? {} : props.errors);
    const prefill = computed(() => props.prefill === undefined ? {} : props.prefill);
    return () => {
      const handleChange = (field, value) => {
        onChange.value && onChange.value(field, value);
      };
      const isPrefilled = field => Boolean(prefill.value[field] && prefill.value[field] === data.value[field]);
      return <div class="space-y-6">
      <div class="border-b border-gray-100 pb-3 flex items-center justify-between flex-wrap gap-2">
        <div>
          <h2 class="text-base font-extrabold text-gray-900 flex items-center gap-2">
            <FontAwesomeIcon icon={faUser} class="text-[#032e92] text-sm" />
            <span>Section A: Personal & KYC Details</span>
          </h2>
          <p class="text-xs text-gray-600 mt-0.5">
            Please review and verify your identity and contact information.
          </p>
        </div>
        <div class="flex items-center gap-1.5 text-xs font-semibold text-blue-800 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-100">
          <FontAwesomeIcon icon={faInfoCircle} />
          <span>Information marked with * is mandatory</span>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Full Name */}
        <div class="sm:col-span-2">
          <div class="flex items-center justify-between mb-1.5">
            <label class="text-xs font-bold text-gray-900">
              Full Name (as per PAN Card) <span class="text-red-500">*</span>
            </label>
            {isPrefilled("full_name") && <span class="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                Prefilled
              </span>}
          </div>
          <div class="relative">
            <input type="text" value={data.value.full_name || ""} onInput={e => handleChange("full_name", e.target.value)} placeholder="e.g. Rahul Sharma" class={`w-full text-xs font-semibold px-3.5 py-2.5 rounded-xl border bg-white focus:outline-none focus:ring-2 transition-all ${errors.value.full_name ? "border-red-400 focus:ring-red-200 text-red-950" : "border-gray-300 focus:border-[#032e92] focus:ring-blue-100 text-gray-900"}`} />
          </div>
          {errors.value.full_name && <p class="text-xs text-red-600 font-semibold mt-1">{errors.value.full_name}</p>}
        </div>

        {/* PAN Number */}
        <div>
          <div class="flex items-center justify-between mb-1.5">
            <label class="text-xs font-bold text-gray-900">
              Permanent Account Number (PAN) <span class="text-red-500">*</span>
            </label>
            {isPrefilled("pan") && <span class="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                Prefilled
              </span>}
          </div>
          <div class="relative">
            <input type="text" maxLength={10} value={data.value.pan || ""} onInput={e => handleChange("pan", e.target.value.toUpperCase().trim())} placeholder="ABCDE1234F" class={`w-full text-xs font-bold uppercase px-3.5 py-2.5 rounded-xl border bg-white focus:outline-none focus:ring-2 transition-all ${errors.value.pan ? "border-red-400 focus:ring-red-200 text-red-950" : "border-gray-300 focus:border-[#032e92] focus:ring-blue-100 text-gray-900"}`} />
          </div>
          <p class="text-[10px] text-gray-600 mt-1">10-character alphanumeric PAN</p>
          {errors.value.pan && <p class="text-xs text-red-600 font-semibold mt-1">{errors.value.pan}</p>}
        </div>

        {/* Date of Birth */}
        <div>
          <div class="flex items-center justify-between mb-1.5">
            <label class="text-xs font-bold text-gray-900">
              Date of Birth <span class="text-red-500">*</span>
            </label>
            {isPrefilled("dob") && <span class="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                Prefilled
              </span>}
          </div>
          <input type="date" max={new Date().toISOString().split("T")[0]} value={data.value.dob || ""} onInput={e => handleChange("dob", e.target.value)} class={`w-full text-xs font-semibold px-3.5 py-2.5 rounded-xl border bg-white focus:outline-none focus:ring-2 transition-all ${errors.value.dob ? "border-red-400 focus:ring-red-200 text-red-950" : "border-gray-300 focus:border-[#032e92] focus:ring-blue-100 text-gray-900"}`} />
          {errors.value.dob && <p class="text-xs text-red-600 font-semibold mt-1">{errors.value.dob}</p>}
        </div>

        {/* Email Address */}
        <div>
          <div class="flex items-center justify-between mb-1.5">
            <label class="text-xs font-bold text-gray-900">
              Email Address <span class="text-red-500">*</span>
            </label>
            {isPrefilled("email") && <span class="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                Prefilled
              </span>}
          </div>
          <input type="email" value={data.value.email || ""} onInput={e => handleChange("email", e.target.value.toLowerCase().trim())} placeholder="name@example.com" class={`w-full text-xs font-semibold px-3.5 py-2.5 rounded-xl border bg-white focus:outline-none focus:ring-2 transition-all ${errors.value.email ? "border-red-400 focus:ring-red-200 text-red-950" : "border-gray-300 focus:border-[#032e92] focus:ring-blue-100 text-gray-900"}`} />
          {errors.value.email && <p class="text-xs text-red-600 font-semibold mt-1">{errors.value.email}</p>}
        </div>

        {/* Mobile Number */}
        <div>
          <div class="flex items-center justify-between mb-1.5">
            <label class="text-xs font-bold text-gray-900">
              Mobile Number <span class="text-red-500">*</span>
            </label>
            {isPrefilled("mobile_no") && <span class="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                Prefilled
              </span>}
          </div>
          <div class="flex items-center">
            <span class="px-3 py-2.5 text-xs font-bold bg-gray-100 text-gray-600 border border-r-0 border-gray-300 rounded-l-xl">
              +91
            </span>
            <input type="tel" maxLength={10} value={data.value.mobile_no || ""} onInput={e => handleChange("mobile_no", e.target.value.replace(/\D/g, ""))} placeholder="9876543210" class={`w-full text-xs font-semibold px-3.5 py-2.5 rounded-r-xl border bg-white focus:outline-none focus:ring-2 transition-all ${errors.value.mobile_no ? "border-red-400 focus:ring-red-200 text-red-950" : "border-gray-300 focus:border-[#032e92] focus:ring-blue-100 text-gray-900"}`} />
          </div>
          {errors.value.mobile_no && <p class="text-xs text-red-600 font-semibold mt-1">{errors.value.mobile_no}</p>}
        </div>

        {/* Gender */}
        <div>
          <label class="text-xs font-bold text-gray-900 block mb-1.5">
            Gender <span class="text-red-500">*</span>
          </label>
          <select value={data.value.gender || ""} onChange={e => handleChange("gender", e.target.value)} class="w-full text-xs font-semibold px-3.5 py-2.5 rounded-xl border border-gray-300 bg-white focus:outline-none focus:border-[#032e92] focus:ring-2 focus:ring-blue-100 text-gray-900">
            <option value="">Select Gender</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
          {errors.value.gender && <p class="text-xs text-red-600 font-semibold mt-1">{errors.value.gender}</p>}
        </div>

        {/* Place of Birth (City) */}
        <div>
          <label class="text-xs font-bold text-gray-900 block mb-1.5">
            Place of Birth (City) <span class="text-red-500">*</span>
          </label>
          <input type="text" value={data.value.place_of_birth || ""} onInput={e => handleChange("place_of_birth", e.target.value)} placeholder="e.g. Mumbai" class="w-full text-xs font-semibold px-3.5 py-2.5 rounded-xl border border-gray-300 bg-white focus:outline-none focus:border-[#032e92] focus:ring-2 focus:ring-blue-100 text-gray-900" />
          {errors.value.place_of_birth && <p class="text-xs text-red-600 font-semibold mt-1">{errors.value.place_of_birth}</p>}
        </div>

        {/* Occupation */}
        <div>
          <label class="text-xs font-bold text-gray-900 block mb-1.5">
            Occupation <span class="text-red-500">*</span>
          </label>
          <select value={data.value.occupation || ""} onChange={e => handleChange("occupation", e.target.value)} class="w-full text-xs font-semibold px-3.5 py-2.5 rounded-xl border border-gray-300 bg-white focus:outline-none focus:border-[#032e92] focus:ring-2 focus:ring-blue-100 text-gray-900">
            <option value="">Select Occupation</option>
            <option value="Salaried">Salaried (Private / Govt)</option>
            <option value="Business / Self-Employed">Business / Self-Employed</option>
            <option value="Professional (Doctor, CA, Lawyer, etc.)">Professional</option>
            <option value="Retired">Retired</option>
            <option value="Homemaker">Homemaker</option>
            <option value="Student">Student</option>
            <option value="Others">Others</option>
          </select>
          {errors.value.occupation && <p class="text-xs text-red-600 font-semibold mt-1">{errors.value.occupation}</p>}
        </div>

        {/* Address Details */}
        <div class="sm:col-span-2 pt-2 border-t border-gray-100">
          <label class="text-xs font-bold text-gray-900 block mb-1.5">
            Residential Address <span class="text-red-500">*</span>
          </label>
          <textarea rows={2} value={data.value.address || data.value.address_line1 || ""} onInput={e => {
              handleChange("address", e.target.value);
              handleChange("address_line1", e.target.value);
            }} placeholder="Flat/House No, Building, Street, Area" class="w-full text-xs font-semibold px-3.5 py-2.5 rounded-xl border border-gray-300 bg-white focus:outline-none focus:border-[#032e92] focus:ring-2 focus:ring-blue-100 text-gray-900" />
          {errors.value.address && <p class="text-xs text-red-600 font-semibold mt-1">{errors.value.address}</p>}
        </div>

        {/* City */}
        <div>
          <label class="text-xs font-bold text-gray-900 block mb-1.5">
            City <span class="text-red-500">*</span>
          </label>
          <input type="text" value={data.value.city || ""} onInput={e => handleChange("city", e.target.value)} placeholder="e.g. Pune" class="w-full text-xs font-semibold px-3.5 py-2.5 rounded-xl border border-gray-300 bg-white focus:outline-none focus:border-[#032e92] focus:ring-2 focus:ring-blue-100 text-gray-900" />
        </div>

        {/* State */}
        <div>
          <label class="text-xs font-bold text-gray-900 block mb-1.5">
            State <span class="text-red-500">*</span>
          </label>
          <input type="text" value={data.value.state || ""} onInput={e => handleChange("state", e.target.value)} placeholder="e.g. Maharashtra" class="w-full text-xs font-semibold px-3.5 py-2.5 rounded-xl border border-gray-300 bg-white focus:outline-none focus:border-[#032e92] focus:ring-2 focus:ring-blue-100 text-gray-900" />
        </div>

        {/* Pincode */}
        <div>
          <label class="text-xs font-bold text-gray-900 block mb-1.5">
            Pincode <span class="text-red-500">*</span>
          </label>
          <input type="text" maxLength={6} value={data.value.pincode || ""} onInput={e => handleChange("pincode", e.target.value.replace(/\D/g, ""))} placeholder="411001" class="w-full text-xs font-semibold px-3.5 py-2.5 rounded-xl border border-gray-300 bg-white focus:outline-none focus:border-[#032e92] focus:ring-2 focus:ring-blue-100 text-gray-900" />
        </div>

        {/* Country */}
        <div>
          <label class="text-xs font-bold text-gray-900 block mb-1.5">Country</label>
          <input type="text" value={data.value.country || "India"} onInput={e => handleChange("country", e.target.value)} class="w-full text-xs font-semibold px-3.5 py-2.5 rounded-xl border border-gray-300 bg-gray-50 text-gray-900" readOnly />
        </div>
      </div>
    </div>;
    };
  }
});
export default PersonalDetailsSection;
