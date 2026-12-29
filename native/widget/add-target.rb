# يضيف ودجت المواسم لمشروع iOS بعد ما ينبني
begin; require 'xcodeproj'; rescue LoadError; system('gem install --user-install --no-document xcodeproj') or abort('xcodeproj'); Gem.clear_paths; require 'xcodeproj'; end
require 'fileutils'
P='ios/App/App.xcodeproj'; D='ios/App/WasmiWidget'
FileUtils.mkdir_p(D); FileUtils.cp(%w[SeasonCore.swift SeasonWidget.swift Info.plist].map{|f| "widget/#{f}"}, D); FileUtils.cp(Dir['widget/res/*'], D)
pr=Xcodeproj::Project.open(P); app=pr.targets.find{|t| t.name=='App'} or abort('App?')
exit 0 if pr.targets.any?{|t| t.name=='WasmiWidget'}
w=pr.new_target(:app_extension,'WasmiWidget',:ios,'17.0',nil,:swift)
g=pr.main_group.new_group('WasmiWidget','WasmiWidget')
Dir["#{D}/*"].sort.each{|f| b=File.basename(f); r=g.new_file(b); if b.end_with?('.swift') then w.source_build_phase.add_file_reference(r) elsif b!='Info.plist' then w.resources_build_phase.add_file_reference(r) end}
w.build_configurations.each{|c| c.build_settings.merge!('PRODUCT_BUNDLE_IDENTIFIER'=>'com.wasmii.app.season','PRODUCT_NAME'=>'WasmiWidget','INFOPLIST_FILE'=>'WasmiWidget/Info.plist','GENERATE_INFOPLIST_FILE'=>'NO','SWIFT_VERSION'=>'5.0','TARGETED_DEVICE_FAMILY'=>'1','IPHONEOS_DEPLOYMENT_TARGET'=>'17.0','SKIP_INSTALL'=>'YES','APPLICATION_EXTENSION_API_ONLY'=>'YES','MARKETING_VERSION'=>'1.0','CURRENT_PROJECT_VERSION'=>'1','CODE_SIGN_STYLE'=>'Automatic','LD_RUNPATH_SEARCH_PATHS'=>['$(inherited)','@executable_path/Frameworks','@executable_path/../../Frameworks'])}
app.add_dependency(w)
ph=app.new_copy_files_build_phase('Embed Foundation Extensions'); ph.symbol_dst_subfolder_spec=:plug_ins
bf=ph.add_file_reference(w.product_reference); bf.settings={'ATTRIBUTES'=>['RemoveHeadersOnCopy']}
pr.save; puts "widget target OK: #{pr.targets.map(&:name).join(', ')}"
